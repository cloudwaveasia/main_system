'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Loader2, User, Calendar, MapPin, Phone, Mail, Camera, CreditCard, Building2, Users } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'

interface Department {
  id: number
  name: string
}

interface Employee {
  id: number
  first_name: string
  middle_name: string
  last_name: string
  personal_email: string
  company_email: string
  birthday: string
  address: string
  phone_number: string
  emergency_phone: string
  national_id: string
  profile_picture: string
  supervisor_id: string
  department_id: string
  status: 'active' | 'inactive'
}

export default function EditEmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [form, setForm] = useState({
    first_name: '',
    middle_name: '',
    last_name: '',
    personal_email: '',
    company_email: '',
    birthday: '',
    address: '',
    phone_number: '',
    emergency_phone: '',
    national_id: '',
    supervisor_id: '',
    department_id: '',
    status: 'active' as 'active' | 'inactive',
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const [supervisors, setSupervisors] = useState<Employee[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { id } = await params
        
        // Fetch employee data
        const empRes = await fetch(`/api/employees/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (empRes.ok) {
          const employee: Employee = await empRes.json()
          const birthday = employee.birthday ? new Date(employee.birthday).toISOString().split('T')[0] : ''
          setForm({
            first_name: employee.first_name || '',
            middle_name: employee.middle_name || '',
            last_name: employee.last_name || '',
            personal_email: employee.personal_email || '',
            company_email: employee.company_email || '',
            birthday,
            address: employee.address || '',
            phone_number: employee.phone_number || '',
            emergency_phone: employee.emergency_phone || '',
            national_id: employee.national_id || '',
            supervisor_id: employee.supervisor_id || '',
            department_id: employee.department_id || '',
            status: employee.status || 'active',
          })
          setPreviewUrl(employee.profile_picture || '')
        } else {
          toast.error('Failed to load employee')
        }

        // Fetch departments
        const deptRes = await fetch('/api/departments', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (deptRes.ok) {
          setDepartments(await deptRes.json())
        }

        // Fetch supervisors
        const supRes = await fetch('/api/employees', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (supRes.ok) {
          setSupervisors(await supRes.json())
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Failed to load employee data')
      }
      setFetching(false)
    }

    fetchData()
  }, [params, token])

  const validatePhone = (phone: string): string | null => {
    if (!phone) return null
    const cleaned = phone.replace(/[\s\-\(\)]/g, '')
    if (!/^(\+94|0)?\d{9,10}$/.test(cleaned)) {
      return 'Invalid phone. Use: +94771234567 or 0771234567'
    }
    return null
  }

  const validateNid = (nid: string): string | null => {
    if (!nid) return null
    const cleaned = nid.trim().toUpperCase()
    if (!/^\d{9}[VX]$/.test(cleaned) && !/^\d{12}$/.test(cleaned)) {
      return 'Invalid NID. Use: 123456789V or 123456789012'
    }
    return null
  }

  const validateEmail = (email: string): string | null => {
    if (!email) return null
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return 'Invalid email format'
    }
    return null
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPEG, PNG, WebP, and GIF images are allowed')
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB')
        return
      }
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    if (!form.first_name.trim()) {
      toast.error('First name is required')
      return
    }
    if (!form.last_name.trim()) {
      toast.error('Last name is required')
      return
    }

    // Validate emails
    if (form.personal_email) {
      const err = validateEmail(form.personal_email)
      if (err) {
        toast.error(`Personal Email: ${err}`)
        return
      }
    }
    if (form.company_email) {
      const err = validateEmail(form.company_email)
      if (err) {
        toast.error(`Company Email: ${err}`)
        return
      }
    }

    // Validate phone numbers
    const phoneErr = validatePhone(form.phone_number)
    if (phoneErr) {
      toast.error(`Phone: ${phoneErr}`)
      return
    }
    const emergErr = validatePhone(form.emergency_phone)
    if (emergErr) {
      toast.error(`Emergency Phone: ${emergErr}`)
      return
    }

    // Validate NID
    const nidErr = validateNid(form.national_id)
    if (nidErr) {
      toast.error(nidErr)
      return
    }

    setLoading(true)
    const { id } = await params

    const res = await fetch(`/api/employees/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(form),
    })

    const data = await res.json()
    setLoading(false)

    if (res.ok) {
      // Upload photo if selected
      if (selectedFile) {
        setUploading(true)
        const formData = new FormData()
        formData.append('file', selectedFile)
        const uploadRes = await fetch(`/api/employees/${id}/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
        if (uploadRes.ok) {
          toast.success('Employee updated and photo uploaded!')
        } else {
          toast.success('Employee updated (photo upload failed)')
        }
        setUploading(false)
      } else {
        toast.success('Employee updated successfully!')
      }
      router.push('/hr/employees')
    } else {
      toast.error(data.error || 'Failed to update employee')
    }
  }

  if (fetching) {
    return (
      <div className="p-6 flex justify-center items-center">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  const fullName = `${form.first_name} ${form.middle_name} ${form.last_name}`.trim()
  const initials = fullName.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
  const displayUrl = previewUrl

  return (
    <div className="p-6 space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
        {/* Profile Picture - Top Left Corner */}
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar className="h-20 w-20 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <AvatarImage src={displayUrl} alt={fullName} />
              <AvatarFallback className="text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div
              className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground cursor-pointer border-2 border-background"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="h-3.5 w-3.5" />
            </div>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
          />
          <div className="pt-1">
            <p className="text-sm font-medium">Profile Photo</p>
            <p className="text-xs text-muted-foreground">
              {selectedFile ? selectedFile.name : 'Click to change'}
            </p>
          </div>
        </div>

        {/* Personal Information */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Personal Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="first_name">First Name *</Label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="first_name"
                  placeholder="John"
                  className="pl-9"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="middle_name">Middle Name</Label>
              <Input
                id="middle_name"
                placeholder="Michael"
                value={form.middle_name}
                onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last_name">Last Name *</Label>
              <Input
                id="last_name"
                placeholder="Doe"
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="birthday">Birthday</Label>
              <div className="relative">
                <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="birthday"
                  type="date"
                  className="pl-9"
                  value={form.birthday}
                  onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="address">Address</Label>
            <div className="relative">
              <MapPin className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="address"
                placeholder="123 Main St, Colombo"
                className="pl-9"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Contact Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  placeholder="+94 77 123 4567"
                  className="pl-9"
                  value={form.phone_number}
                  onChange={(e) => setForm({ ...form, phone_number: e.target.value.replace(/[^\d+\s\-\(\)]/g, '') })}
                />
              </div>
              <p className="text-xs text-muted-foreground">Format: +94771234567 or 0771234567</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="emergency">Emergency Phone</Label>
              <div className="relative">
                <Phone className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="emergency"
                  placeholder="+94 77 987 6543"
                  className="pl-9"
                  value={form.emergency_phone}
                  onChange={(e) => setForm({ ...form, emergency_phone: e.target.value.replace(/[^\d+\s\-\(\)]/g, '') })}
                />
              </div>
              <p className="text-xs text-muted-foreground">Format: +94771234567 or 0771234567</p>
            </div>
          </div>
        </div>

        {/* Identification & Status */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Identification & Status
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="nid">Sri Lankan National ID</Label>
              <div className="relative">
                <CreditCard className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="nid"
                  placeholder="123456789V or 123456789012"
                  className="pl-9"
                  value={form.national_id}
                  onChange={(e) => setForm({ ...form, national_id: e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) })}
                />
              </div>
              <p className="text-xs text-muted-foreground">Format: 123456789V or 123456789012</p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <Select
                value={form.status}
                onValueChange={(value: 'active' | 'inactive') =>
                  setForm({ ...form, status: value })
                }
              >
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/employees')}
            disabled={loading || uploading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading || uploading}>
            {(loading || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {(loading || uploading) ? 'Saving...' : 'Update Employee'}
          </Button>
        </div>
      </form>
    </div>
  )
}
