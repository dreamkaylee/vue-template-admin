import type { AxiosInstance, AxiosResponse } from 'axios'
import type { IPlugin } from '../types'

export class AxiosPluginManager {
  private instance: AxiosInstance
  private plugins: IPlugin[] = []
  private requestInterceptorId: number | null = null
  private responseInterceptorId: number | null = null

  constructor(instance: AxiosInstance, plugins: IPlugin[] = []) {
    this.instance = instance
    plugins.forEach((p) => this.register(p))
    this.setupInterceptors()
  }

  /**
   * Register a new plugin
   */
  public register(plugin: IPlugin) {
    if (this.plugins.find((p) => p.name === plugin.name)) {
      console.warn(`[AxiosPluginManager] Plugin ${plugin.name} already registered.`)
      return
    }

    // Insert and sort
    this.plugins.push(plugin)
    this.sortPlugins()

    if (plugin.onInstall) {
      plugin.onInstall(this.instance)
    }
  }

  /**
   * Unregister a plugin by name
   */
  public unregister(pluginName: string) {
    const index = this.plugins.findIndex((p) => p.name === pluginName)
    if (index !== -1) {
      this.plugins.splice(index, 1)
    }
  }

  /**
   * Remove all interceptors and plugins
   */
  public destroy() {
    if (this.requestInterceptorId !== null) {
      this.instance.interceptors.request.eject(this.requestInterceptorId)
      this.requestInterceptorId = null
    }
    if (this.responseInterceptorId !== null) {
      this.instance.interceptors.response.eject(this.responseInterceptorId)
      this.responseInterceptorId = null
    }
    this.plugins = []
  }

  private sortPlugins() {
    // High priority first
    this.plugins.sort((a, b) => (b.priority || 0) - (a.priority || 0))
  }

  private setupInterceptors() {
    // Request Interceptor
    this.requestInterceptorId = this.instance.interceptors.request.use(
      async (config) => {
        let currentConfig = config
        // Request Phase: Iterate High Priority -> Low Priority
        for (const plugin of this.plugins) {
          if (plugin.beforeRequest) {
            try {
              currentConfig = await plugin.beforeRequest(currentConfig)
            } catch (error) {
              // If setup fails, we assume it's a request error
              return Promise.reject(error)
            }
          }
        }
        return currentConfig
      },
      async (error: unknown) => {
        let currentError = error
        // Request Error Phase: Iterate High Priority -> Low Priority
        for (const plugin of this.plugins) {
          if (plugin.onRequestError) {
            try {
              // Try to handle/transform error
              // Note: Request errors are rare (usually config issues)
              const result = await plugin.onRequestError(currentError)
              currentError = result
            } catch (e) {
              currentError = e
            }
          }
        }
        return Promise.reject(currentError)
      },
    )

    // Response Interceptor
    this.responseInterceptorId = this.instance.interceptors.response.use(
      async (response) => {
        let currentResponse = response
        // Response Phase: Iterate Low Priority -> High Priority (Onion wrapper)
        // Reverse the plugins list
        const reversedPlugins = [...this.plugins].reverse()

        for (const plugin of reversedPlugins) {
          if (plugin.afterResponse) {
            try {
              currentResponse = await plugin.afterResponse(currentResponse)
            } catch (error) {
              return Promise.reject(error)
            }
          }
        }
        return currentResponse
      },
      async (error: unknown) => {
        let currentError = error
        let isErrorState = true
        let currentResponse: unknown = null

        // Response Error Phase: Iterate Low Priority -> High Priority
        const reversedPlugins = [...this.plugins].reverse()

        for (const plugin of reversedPlugins) {
          if (isErrorState) {
            if (plugin.onResponseError) {
              try {
                // If this returns a value, we consider it recovered
                currentResponse = await plugin.onResponseError(currentError)
                // If we get here, it means we recovered.
                isErrorState = false
              } catch (e) {
                // Still in error state, update error
                currentError = e
              }
            }
          } else {
            // We are now in success state (recovered by a previous inner plugin)
            // Execute afterResponse for the remaining outer plugins
            if (
              plugin.afterResponse &&
              currentResponse &&
              typeof currentResponse === 'object' &&
              'config' in currentResponse
            ) {
              try {
                currentResponse = await plugin.afterResponse(currentResponse as AxiosResponse)
              } catch (e) {
                // Oops, success processing failed, back to error state
                currentError = e
                isErrorState = true
              }
            }
          }
        }

        if (isErrorState) {
          return Promise.reject(currentError)
        } else {
          return currentResponse
        }
      },
    )
  }
}
