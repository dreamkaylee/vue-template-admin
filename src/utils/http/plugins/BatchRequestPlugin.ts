export function all<T>(promises: (T | Promise<T>)[]): Promise<T[]> {
  return Promise.all(promises)
}

export function spread<T, R>(callback: (...args: T[]) => R): (array: T[]) => R {
  return function (array: T[]) {
    return callback(...array)
  }
}
