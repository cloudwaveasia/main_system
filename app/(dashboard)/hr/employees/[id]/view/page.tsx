'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Loader2, User, Calendar, MapPin, Phone, CreditCard, Hash, CalendarDays, ArrowLeft } from 'lucide-react'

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

export default function ViewEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [fetching, setFetching] = useState(true)
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    const fetchEmployee = async () => {
      const { id } = await params
      const res = await fetch(`/api/employees/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (res.ok) {
        const data: Employee = await res.json()
        setEmployee(data)
      }
      setFetching(false)
    }

    fetchEmployee()
  }, [params, token])

  if (fetching) {
    return (
      <div className="p-6 flex justify-center items-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="p-6">
        <p className="text-center text-muted-foreground">Employee not found.</p>
        <Button className="mt-4" onClick={() => router.push('/employees')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Employees
        </Button>
      </div>
    )
  }

  const initials = employee.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)

  const formatDate = (date: string) => {
    if (!date) return 'N/A'
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="p-6 space-y-6">
      {/* Back button */}
      <Button variant="ghost" onClick={() => router.push('/hr/employees')}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Employees
      </Button>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <Avatar className="h-28 w-28">
            <AvatarImage src={employee.profile_picture} alt={employee.name} />
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>
          <div>
            <h1 className="text-2xl font-bold">{employee.name}</h1>
            <div className="flex items-center justify-center gap-2 mt-2">
              <Badge variant="outline" className="font-mono text-xs">
                <Hash className="mr-1 h-3 w-3" />
                {employee.employee_id}
              </Badge>
              <Badge variant={employee.status === 'active' ? 'default' : 'destructive'}>
                {employee.status}
              </Badge>
            </div>
          </div>
        </div>

        <Separator />

        {/* Personal Information */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Personal Information
          </h2>
          <Separator />
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Birthday</p>
                <p className="text-sm text-muted-foreground">{formatDate(employee.birthday)}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Address</p>
                <p className="text-sm text-muted-foreground">{employee.address || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Contact Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Phone Number</p>
                <p className="text-sm text-muted-foreground">{employee.phone_number || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-sm font-medium">Emergency Phone</p>
                <p className="text-sm text-muted-foreground">{employee.emergency_phone || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Identification */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Identification
          </h2>
          <Separator />
          <div className="flex items-start gap-3">
            <CreditCard className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
            <div>
              <p className="text-sm font-medium">Sri Lankan National ID</p>
              <p className="text-sm text-muted-foreground font-mono">{employee.national_id || 'N/A'}</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* System Info */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            System Information
          </h2>
          <Separator />
          <div className="flex items-start gap-3">
            <CalendarDays className="mt-0.5 h-4 w-4 text-muted-foreground shrink-0" />
            <div>
              <p className="text-sm font-medium">Registered On</p>
              <p className="text-sm text-muted-foreground">{formatDate(employee.created_at)}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            variant="outline"
            onClick={() => router.push(`/hr/employees/${employee.id}/edit`)}
          >
            <User className="mr-2 h-4 w-4" />
            Edit Employee
          </Button>
        </div>
      </div>
    </div>
  )
}
