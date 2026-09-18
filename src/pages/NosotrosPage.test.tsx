import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { NosotrosPage } from '@/pages/NosotrosPage'

function renderPage() {
  return render(
    <MemoryRouter>
      <NosotrosPage />
    </MemoryRouter>,
  )
}

describe('NosotrosPage', () => {
  it('renderiza el hero estático', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nuestra historia')
    expect(screen.getByText(/del campo a tu taza/i)).toBeInTheDocument()
  })

  it('renderiza proceso y CTA sin cargar contenido de Supabase', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: /del grano a la taza/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /reservar visita/i })).toHaveAttribute('href', '/reservas')
    expect(screen.getByRole('link', { name: /ver la tienda/i })).toHaveAttribute('href', '/tienda')
  })
})
