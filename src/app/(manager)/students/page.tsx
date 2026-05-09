"use client"

import { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { 
  Search, 
  User, 
  MoreVertical, 
  Calendar,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  Award,
  TrendingUp,
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { useAuth } from "@/contexts/AuthContext"
import apiClient from "@/lib/api-client"
import MessageIcon from "@/components/MessageIcon"
import useSWR from 'swr'
import { EmeraldLoader } from "@/components/EmeraldLoader"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const fetcher = (url: string) => apiClient.get(url).then(res => res)

interface Student {
  id: string
  firstName: string
  lastName: string
  email: string
  phone?: string
  address?: string
  level: string
  subscription: string
  language: string
  progress: number
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
  lastActivity?: string
  enrollments: number
  testAttempts: number
  averageScore: number
  createdAt: string
  achievements: any[]
  profileImage?: string
}

export default function ManagerStudentsPage() {
  const { t } = useLanguage()
  const { user, isAuthenticated, isManager, isAdmin } = useAuth()
  const router = useRouter()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // Simple debounce effect
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchTerm])
  
  const [selectedLevels, setSelectedLevels] = useState<string[]>([])
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [paginationData, setPaginationData] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })

  // Fetch stats from global analytics
  const { data: statsResponse } = useSWR(
    isAuthenticated && (isManager || isAdmin) ? '/admin/statistics' : null,
    fetcher
  )

  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    averageProgress: 0,
    totalEnrollments: 0,
    completedCourses: 0,
    eligibleTCF: 0
  })

  // Dynamic API endpoint based on manager role
  const getApiEndpoint = () => {
    const baseParams = `page=${page}&limit=${limit}&search=${debouncedSearch}`
    
    if (isManager && !isAdmin) {
      return `/manager/students?${baseParams}`
    } else {
      return `/admin/users?role=STUDENT&${baseParams}`
    }
  }

  // Fetch students from backend using SWR with dynamic endpoint
  const { data: response, isLoading: swrLoading, error: swrError } = useSWR(
    isAuthenticated && (isManager || isAdmin) ? getApiEndpoint() : null,
    fetcher
  )

  // Update stats when response changes
  useEffect(() => {
    if (statsResponse?.success && statsResponse?.data) {
      const data = statsResponse.data as any
      setStats(prev => ({
        ...prev,
        totalStudents: data.totalUsers || 0,
        activeStudents: data.totalUsers || 0, // Fallback if active not provided
        monthlyGrowth: data.monthlyGrowth
      }))
    }
  }, [statsResponse])

  useEffect(() => {
    if (response?.success && response?.data) {
      const studentsData = Array.isArray(response.data) ? response.data : []
      
      const transformedStudents: Student[] = studentsData.map((student: any) => ({
        id: student.id,
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        email: student.email,
        phone: student.phone,
        address: student.address,
        level: student.level || 'A1',
        subscription: student.subscriptionTier || 'FREE',
        language: student.language || 'French',
        progress: student.progress || 0,
        status: student.status || 'ACTIVE',
        lastActivity: student.lastLoginAt || student.lastActivityAt,
        enrollments: student._count?.courseEnrollments || 0,
        testAttempts: student._count?.testAttempts || 0,
        averageScore: student.averageScore || 0,
        createdAt: student.createdAt,
        achievements: student.achievements || [],
        profileImage: student.profileImage
      }))

      setStudents(transformedStudents)
      
      const res = response as any
      if (res.pagination) {
        setPaginationData(res.pagination)
      }

      setLoading(false)
    }
  }, [response])

  useEffect(() => {
    if (swrError) {
      setLoading(false)
    }
  }, [swrError])

  // Filter students based on search and filters
  // No local filtering needed anymore, but keeping current filteredStudents for compatibility with the map below
  // In a real server-side search, filteredStudents is just the `students` list from backend
  const filteredStudents = students

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'INACTIVE':
        return <XCircle className="w-4 h-4 text-gray-400" />
      case 'SUSPENDED':
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800'
      case 'INACTIVE':
        return 'bg-gray-100 text-gray-800'
      case 'SUSPENDED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getSubscriptionColor = (subscription: string, userRole?: string) => {
    // Admin and managers don't need subscriptions
    if (userRole === 'ADMIN' || userRole === 'JUNIOR_MANAGER' || userRole === 'SENIOR_MANAGER') {
      return "bg-gray-100 text-gray-800"
    }

    switch (subscription) {
      case "FREE":
      case "GRATUIT":
        return "bg-green-100 text-green-800"
      case "ESSENTIEL":
        return "bg-blue-100 text-blue-800"
      case "PREMIUM":
        return "bg-orange-100 text-orange-800"
      case "PRO_PLUS":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleViewProfile = (student: Student) => {
    router.push(`/manager/students/${student.id}`)
  }

  const handleEditStudent = (student: Student) => {
    // TODO: Implement edit functionality
    console.log('Edit student:', student)
  }

  const handleDeleteStudent = (student: Student) => {
    // TODO: Implement delete functionality
    console.log('Delete student:', student)
  }

  if (loading || swrLoading) {
    return <EmeraldLoader message={t("Chargement des étudiants...", "Loading students...")} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Students List</h1>
              <p className="text-sm text-gray-600 mt-1">Home / Students</p>
            </div>
            <div className="flex items-center space-x-3">
              <MessageIcon 
                className="bg-purple-600 hover:bg-purple-700 text-white"
                size="md"
                variant="default"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalStudents}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Students</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeStudents}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Progress</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.averageProgress}%</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Eligible TCF/TEF</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.eligibleTCF}</p>
                </div>
                <div className="p-3 bg-orange-100 rounded-full">
                  <Award className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Students Table */}
        <Card className="bg-white border border-gray-200">
          <CardHeader className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900">Students Information</CardTitle>
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search by name or email"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-64"
                  />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="flex items-center space-x-2">
                      <Filter className="w-4 h-4" />
                      <span>Last 30 days</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem>Last 7 days</DropdownMenuItem>
                    <DropdownMenuItem>Last 30 days</DropdownMenuItem>
                    <DropdownMenuItem>Last 90 days</DropdownMenuItem>
                    <DropdownMenuItem>All time</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead className="w-12">
                    <input type="checkbox" className="rounded border-gray-300" />
                  </TableHead>
                  <TableHead className="font-semibold text-gray-900">Student Name</TableHead>
                  <TableHead className="font-semibold text-gray-900">Email</TableHead>
                  <TableHead className="font-semibold text-gray-900">Level</TableHead>
                  <TableHead className="font-semibold text-gray-900">Subscription</TableHead>
                  <TableHead className="font-semibold text-gray-900">Language</TableHead>
                  <TableHead className="font-semibold text-gray-900">Progress</TableHead>
                  <TableHead className="font-semibold text-gray-900">Status</TableHead>
                  <TableHead className="font-semibold text-gray-900">Enrollments</TableHead>
                  <TableHead className="font-semibold text-gray-900">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id} className="hover:bg-gray-50">
                    <TableCell>
                      <input type="checkbox" className="rounded border-gray-300" />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={student.profileImage} />
                          <AvatarFallback className="bg-purple-100 text-purple-600 text-sm font-medium">
                            {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-gray-900">
                            {student.firstName} {student.lastName}
                          </p>
                          <p className="text-sm text-gray-500">#{student.id.slice(-6)}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{student.email}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-medium">
                        {student.level}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getSubscriptionColor(student.subscription)} font-medium`}>
                        {student.subscription}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-900">{student.language}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${student.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-gray-900">{student.progress}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(student.status)}
                        <Badge className={`${getStatusColor(student.status)} font-medium`}>
                          {student.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-900">{student.enrollments}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <MessageIcon
                          contactId={student.id}
                          size="sm"
                          variant="ghost"
                          className="hover:bg-blue-50"
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewProfile(student)}
                          className="p-2 hover:bg-green-50"
                        >
                          <Eye className="w-4 h-4 text-green-600" />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="ghost" className="p-2 hover:bg-gray-50">
                              <MoreVertical className="w-4 h-4 text-gray-600" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEditStudent(student)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              onClick={() => handleDeleteStudent(student)}
                              className="text-red-600"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          
          <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <div className="text-sm text-gray-500">
              Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, paginationData.total)} of {paginationData.total} students
            </div>
            
            <div className="flex items-center space-x-6">
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-500 whitespace-nowrap">Rows per page</span>
                <Select
                  value={limit.toString()}
                  onValueChange={(val) => {
                    setLimit(parseInt(val))
                    setPage(1)
                  }}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Pagination className="w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => setPage(p => Math.max(1, p - 1))}
                      className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: Math.min(5, paginationData.totalPages) }, (_, i) => {
                    // Simple pagination logic for now
                    const pageNum = i + 1
                    return (
                      <PaginationItem key={pageNum}>
                        <PaginationLink 
                          isActive={page === pageNum}
                          onClick={() => setPage(pageNum)}
                          className="cursor-pointer"
                        >
                          {pageNum}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  })}

                  {paginationData.totalPages > 5 && <PaginationEllipsis />}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => setPage(p => Math.min(paginationData.totalPages, p + 1))}
                      className={page === paginationData.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          </div>
        </CardContent>
        </Card>
      </div>
    </div>
  )
}
