import { useEffect, useState } from 'react'

export const useDebounce = (value, delay) => {
  const [ debouncedValue, setDebouncedValue ] = useState({ value: value, isWait: false })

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
    [value, delay]
  )

  return debouncedValue
}