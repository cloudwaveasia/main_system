'use client'

import * as React from 'react'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Separator } from '@/components/ui/separator'
import { AlertCircle, Loader2, User, Calendar, MapPin, Phone, Camera, Lock, Building2, Users } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Copy, Check } from 'lucide-react'

interface Department {
  id: number
  name: string
}

interface Employee {
  id: number
  first_name: string
  last_name: string
}

interface PasswordDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onDone: () => void
  password: string
  email: string
  firstName: string
  lastName: string
}

function PasswordDialog({
  open,
  onOpenChange,
  onDone,
  password,
  email,
  firstName,
  lastName,
}: PasswordDialogProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDone = () => {
    onOpenChange(false)
    onDone()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>User Account Created Successfully</DialogTitle>
          <DialogDescription>
            Save this password in a secure location. The employee will need this to login.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">Employee Name</Label>
            <p className="text-sm text-muted-foreground">{firstName} {lastName}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Email (Username)</Label>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">Generated Password</Label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-muted p-2 rounded border">
                <Lock className="h-4 w-4 text-muted-foreground" />
                <code className="text-sm font-mono flex-1 break-all">{password}</code>
              </div>
              <Button
                size="icon"
                variant="outline"
                onClick={handleCopy}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="text-xs">
              Store this password securely. The employee should change it on first login.
            </AlertDescription>
          </Alert>
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handleDone}>Done</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function NewEmployeePage() {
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
    user_role: 'employee',
  })

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [createUserAccount, setCreateUserAccount] = useState(true)
  const [departments, setDepartments] = useState<Department[]>([])
  const [supervisors, setSupervisors] = useState<Employee[]>([])
  const [showPasswordDialog, setShowPasswordDialog] = useState(false)
  const [generatedPassword, setGeneratedPassword] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null

  // Fetch departments and supervisors on mount
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch departments
        const deptRes = await fetch('/api/departments', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (deptRes.ok) {
          setDepartments(await deptRes.json())
        }

        // Fetch supervisors (employees who can be supervisors)
        const supRes = await fetch('/api/employees', {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (supRes.ok) {
          setSupervisors(await supRes.json())
        }
      } catch (err) {
        console.error('Error fetching data:', err)
      }
    }
    if (token) fetchData()
  }, [token])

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

    if (createUserAccount) {
      if (!form.company_email.trim()) {
        toast.error('Company email is required when creating a user account')
        return
      }
      const err = validateEmail(form.company_email)
      if (err) {
        toast.error(`Company Email: ${err}`)
        return
      }
    } else if (form.company_email) {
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

    const res = await fetch('/api/employees', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...form,
        create_user_account: createUserAccount,
        user_role: form.user_role,
      }),
    })

    const data = await res.json()

    if (res.ok) {
      const employeeId = data.id

      // Show password dialog if user was created
      if (data.generated_password) {
        setGeneratedPassword(data.generated_password)
        setShowPasswordDialog(true)
      }

      // Upload photo if selected
      if (selectedFile && employeeId) {
        setUploading(true)
        const formData = new FormData()
        formData.append('file', selectedFile)
        const uploadRes = await fetch(`/api/employees/${employeeId}/upload`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        })
        if (uploadRes.ok) {
          toast.success('Employee created and photo uploaded!')
        } else {
          toast.success('Employee created (photo upload failed)')
        }
        setUploading(false)
      } else {
        toast.success('Employee created successfully!')
      }

      // Stay on form - don't redirect
      setLoading(false)
    } else {
      toast.error(data.error || 'Failed to create employee')
      setLoading(false)
    }
  }

  const handlePasswordDialogDone = () => {
    router.push('/dashboard/employees')
  }

  const fullName = `${form.first_name} ${form.middle_name} ${form.last_name}`.trim()
  const initials = fullName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
  const displayUrl = previewUrl

  return (
    <div className="p-6 space-y-6">
      <PasswordDialog
        open={showPasswordDialog}
        onOpenChange={setShowPasswordDialog}
        onDone={handlePasswordDialogDone}
        password={generatedPassword}
        email={form.company_email}
        firstName={form.first_name}
        lastName={form.last_name}
      />

      <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
        {/* Profile Picture - Top Left Corner */}
        <div className="flex items-start gap-4">
          <div className="relative">
            <Avatar className="h-20 w-20 cursor-pointer" onClick={() => fileInputRef.current?.click()}>
              <AvatarImage src={displayUrl} alt={fullName} />
              <AvatarFallback className="text-lg">{initials || 'EP'}</AvatarFallback>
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
              {selectedFile ? selectedFile.name : 'Click to upload'}
            </p>
          </div>
        </div>

        {/* Personal Information */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Personal Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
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
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="middle_name"
                  placeholder="James"
                  className="pl-9"
                  value={form.middle_name}
                  onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last_name">Last Name *</Label>
              <div className="relative">
                <User className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="last_name"
                  placeholder="Doe"
                  className="pl-9"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                  required
                />
              </div>
            </div>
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

        {/* Email Information */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Email Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="personal_email">Personal Email</Label>
              <Input
                id="personal_email"
                type="email"
                placeholder="john@personal.com"
                value={form.personal_email}
                onChange={(e) => setForm({ ...form, personal_email: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company_email">Company Email {createUserAccount && '*'}</Label>
              <Input
                id="company_email"
                type="email"
                placeholder="john@cloudwave.com"
                value={form.company_email}
                onChange={(e) => setForm({ ...form, company_email: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* User Account Toggle */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Account Settings
          </h2>
          <Separator />
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3">
              <Switch
                checked={createUserAccount}
                onCheckedChange={setCreateUserAccount}
              />
              <div>
                <Label className="font-medium">Create User Account</Label>
                <p className="text-xs text-muted-foreground">
                  {createUserAccount
                    ? 'A user account will be created with a generated password'
                    : 'No user account will be created'}
                </p>
              </div>
            </div>
            {createUserAccount && (
              <div className="pl-2 space-y-1.5">
                <Label htmlFor="user_role">User Role / Permission *</Label>
                <Select value={form.user_role} onValueChange={(value) => setForm({ ...form, user_role: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employee">Employee</SelectItem>
                    <SelectItem value="clerk">Clerk</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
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

        {/* Organizational Information */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Organizational Information
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="department">Department</Label>
              <Select value={form.department_id} onValueChange={(value) => setForm({ ...form, department_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id.toString()}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="supervisor">Supervisor</Label>
              <Select value={form.supervisor_id} onValueChange={(value) => setForm({ ...form, supervisor_id: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a supervisor" />
                </SelectTrigger>
                <SelectContent>
                  {supervisors.map((sup) => (
                    <SelectItem key={sup.id} value={sup.id.toString()}>
                      {sup.first_name} {sup.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Identification */}
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Identification
          </h2>
          <Separator />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="nid">Sri Lankan National ID</Label>
              <Input
                id="nid"
                placeholder="123456789V or 123456789012"
                value={form.national_id}
                onChange={(e) => setForm({ ...form, national_id: e.target.value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) })}
              />
              <p className="text-xs text-muted-foreground">Format: 123456789V or 123456789012</p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/dashboard/hr/employees')}
            disabled={loading || uploading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={loading || uploading}>
            {(loading || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {(loading || uploading) ? 'Creating...' : 'Create Employee'}
          </Button>
        </div>
      </form>
    </div>
  )
}
