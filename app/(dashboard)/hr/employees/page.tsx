'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataTable } from '@/components/ui/data-table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Edit, Trash2, MoreHorizontal, Eye, Plus, FileText } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { EmployeeViewDialog } from '@/components/employee-view-dialog'
import { DeleteEmployeeDialog } from '@/components/delete-employee-dialog'
import Link from 'next/link'

interface Employee {
  id: number
  employee_id: string
  name: string
  birthday: string
  address: string
  phone_number: string
  emergency_phone: string
  national_id: string
  profile_picture: string
  status: 'active' | 'inactive'
  created_at: string
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [viewOpen, setViewOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState<{ id: number; name: string } | null>(null)
  const router = useRouter()
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  const fetchEmployees = async () => {
    const res = await fetch('/api/employees', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      const data = await res.json()
      setEmployees(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    if (!token) {
      router.push('/login')
      return
    }
    fetchEmployees()
  }, [token, router])

  const deleteEmployee = async (id: number, name: string) => {
    setEmployeeToDelete({ id, name })
    setDeleteDialogOpen(true)
  }

  const confirmDeleteEmployee = async () => {
    if (!employeeToDelete) return
    setDeleteDialogOpen(false)

    const res = await fetch(`/api/employees/${employeeToDelete.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    })

    if (res.ok) {
      toast.success('Employee deleted successfully')
      fetchEmployees()
    } else {
      toast.error('Failed to delete employee')
    }
    setEmployeeToDelete(null)
  }

  const handleQuickView = (employee: Employee) => {
    setSelectedEmployee(employee)
    setViewOpen(true)
  }

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: 'profile_picture',
      header: '',
      cell: ({ row }) => {
        const employee = row.original
        const initials = employee.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
        return (
          <Avatar className="h-8 w-8">
            <AvatarImage src={employee.profile_picture} alt={employee.name} />
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
        )
      },
    },
    {
      accessorKey: 'employee_id',
      header: 'Employee ID',
      cell: ({ row }) => (
        <Badge variant="outline" className="font-mono">
          {row.getValue('employee_id')}
        </Badge>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Name',
    },
    {
      accessorKey: 'phone_number',
      header: 'Phone',
      cell: ({ row }) => (
        <span className="text-sm">{row.getValue('phone_number') || 'N/A'}</span>
      ),
    },
    {
      accessorKey: 'national_id',
      header: 'National ID',
      cell: ({ row }) => (
        <span className="text-sm font-mono">{row.getValue('national_id') || 'N/A'}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.getValue('status') as string
        return (
          <Badge variant={status === 'active' ? 'default' : 'destructive'}>
            {status}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const employee = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleQuickView(employee)}>
                <Eye className="mr-2 h-4 w-4" />
                Quick View
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/hr/employees/${employee.id}/view`}>
                  <FileText className="mr-2 h-4 w-4" />
                  View Full
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/hr/employees/${employee.id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => deleteEmployee(employee.id, employee.name)}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  if (loading) {
    return (
      <div className="p-10 text-center w-full h-full flex justify-center items-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
    
      <DataTable columns={columns} data={employees} />

      <EmployeeViewDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        employee={selectedEmployee}
      />

      <DeleteEmployeeDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        employeeName={employeeToDelete?.name || ''}
        onConfirm={confirmDeleteEmployee}
      />
    </div>
  )
}
