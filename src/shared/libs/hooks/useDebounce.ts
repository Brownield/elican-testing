import { useEffect, useState } from 'react'

export const useDebounce = <T>(value: T, delay?: number): T => {
  const [ debouncedValue, setDebouncedValue ] = useState<any>({ value: value, isWait: false })

  useEffect(
    () => {
      setDebouncedValue({
        ...debouncedValue,
        isWait: true
      })
      const handler = setTimeout(() => {
        setDebouncedValue({
          ...debouncedValue,
          value: value,
          isWait: false
        })
      }, delay)

      debouncedValue.clear = () => {
        setDebouncedValue({
          ...debouncedValue,
          isWait: false
        })
        clearTimeout(handler)
      }
      return () => {
        setDebouncedValue({
          ...debouncedValue,
          isWait: false
        })
        clearTimeout(handler)
      }
    },
    [ value, delay ]
  )

  return debouncedValue
}