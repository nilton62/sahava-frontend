import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { AdminTable } from '@/components/admin/AdminTable'
import type { AdminTableColumn } from '@/components/admin/AdminTable'

interface Row {
  id: string
  name: string
  qty: number
}

const rows: Row[] = [
  { id: 'a', name: 'Manzana', qty: 3 },
  { id: 'b', name: 'Banana', qty: 1 },
  { id: 'c', name: 'Cereza', qty: 2 },
]

const columns: AdminTableColumn<Row>[] = [
  {
    key: 'name',
    label: 'Nombre',
    sortValue: (row) => row.name,
    render: (row) => row.name,
  },
  {
    key: 'qty',
    label: 'Cantidad',
    align: 'right',
    sortValue: (row) => row.qty,
    render: (row) => String(row.qty),
  },
]

describe('AdminTable', () => {
  it('muestra todas las filas sin paginar cuando caben', () => {
    render(<AdminTable columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={5} />)
    expect(screen.getByText('Manzana')).toBeInTheDocument()
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.getByText('Cereza')).toBeInTheDocument()
  })

  it('muestra estado vacío cuando no hay filas', () => {
    render(<AdminTable columns={columns} rows={[]} rowKey={(row) => row.id} emptyLabel="Sin datos" />)
    expect(screen.getByText('Sin datos')).toBeInTheDocument()
  })

  it('ordena por columna al hacer clic en el encabezado', () => {
    render(<AdminTable columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={5} />)
    fireEvent.click(screen.getByRole('button', { name: 'Cantidad' }))
    const table = screen.getAllByRole('table')[0]
    const cells = within(table).getAllByRole('cell')
    expect(cells[0]).toHaveTextContent('Banana')
    fireEvent.click(screen.getByRole('button', { name: 'Cantidad' }))
    const cellsDesc = within(table).getAllByRole('cell')
    expect(cellsDesc[0]).toHaveTextContent('Manzana')
  })

  it('pagina cuando hay más filas que pageSize', () => {
    render(<AdminTable columns={columns} rows={rows} rowKey={(row) => row.id} pageSize={2} />)
    expect(screen.getByText('Manzana')).toBeInTheDocument()
    expect(screen.getByText('Banana')).toBeInTheDocument()
    expect(screen.queryByText('Cereza')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }))
    expect(screen.getByText('Cereza')).toBeInTheDocument()
    expect(screen.queryByText('Manzana')).not.toBeInTheDocument()
  })
})