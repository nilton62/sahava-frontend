import { useCallback, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { CartContext } from '@/state/cart-context'
import type { CartItem, Product } from '@/lib/types'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => item.product.id === product.id)
      if (existing) {
        return current.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item,
        )
      }
      return [...current, { product, quantity }]
    })
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((current) => current.filter((item) => item.product.id !== productId))
  }, [])

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.product.id !== productId))
      return
    }
    setItems((current) =>
      current.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item,
      ),
    )
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const { count, subtotal } = useMemo(() => {
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)
    const totalSubtotal = items.reduce((sum, item) => {
      const unitPrice = item.product.price?.saleAmount ?? item.product.price?.regularAmount ?? 0
      return sum + unitPrice * item.quantity
    }, 0)
    return { count: totalCount, subtotal: totalSubtotal }
  }, [items])

  const value = useMemo(
    () => ({ items, count, subtotal, addItem, removeItem, updateQuantity, clear }),
    [items, count, subtotal, addItem, removeItem, updateQuantity, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}