"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Users, Building, FolderOpen, Search, Plus, Calendar, Eye, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { apiClient, mapSubmissionStatus, DEFAULT_ORGANIZATION_ID } from "@/lib/api"

interface Submission {
  id: string;
  title: string;
  status: string;
  status_code: number;
  organization_id: string;
  document_type_id: string;
  created_at: string;
  updated_at: string;
  fiscal_year: number;
}

export default function SubmissionsPage() {
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true)
        const data = await apiClient.getSubmissions({ organizationId: DEFAULT_ORGANIZATION_ID })
        setSubmissions(data as Submission[])
      } catch (error) {
        console.error("Error fetching submissions:", error)
        setSubmissions([])
      } finally {
        setLoading(false)
      }
    }

    fetchSubmissions()
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'submitted':
        return 'bg-blue-100 text-blue-800'
      case 'under_review':
        return 'bg-orange-100 text-orange-800'
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }



  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900">
                  Pravia CRM with AI
                </div>
                <div className="text-xs text-gray-500">Document Management</div>
              </div>
            </div>

            <nav className="hidden md:flex space-x-8">
              <Link href="/dashboard" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/submissions" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Submissions
              </Link>
              <Link href="/contacts" className="text-gray-700 hover:text-gray-900 text-sm font-medium">
                Contacts
              </Link>
            </nav>

            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Test User</span>
              <Link href="/" className="text-sm text-blue-600 hover:text-blue-800">
                Sign Out
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
          {/* Department Badge */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center">
                <Building className="w-6 h-6 text-teal-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">
                  DOT / CALTRANS
                </div>
                <div className="text-xs text-gray-500">Department</div>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <Building className="w-5 h-5" />
              <span>Dashboard</span>
            </Link>
            <Link
              href="/contacts"
              className="flex items-center space-x-3 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
            >
              <Users className="w-5 h-5" />
              <span>Contacts</span>
            </Link>
            <Link href="/submissions" className="flex items-center space-x-3 px-3 py-2 rounded-lg bg-gray-100 text-gray-900">
              <FolderOpen className="w-5 h-5" />
              <span className="font-medium">Submissions</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Submissions</h1>
              <p className="text-gray-600 mt-1">
                View and manage all document submissions
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search submissions..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <Link href="/upload" className="cursor-pointer">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Document
                </Button>
              </Link>
            </div>
          </div>

          {/* Submissions Table */}
          <Card className="border-gray-200">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Document Title</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Status</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Fiscal Year</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Submitted</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Last Updated</th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-gray-900">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {loading ? (
                      <tr>
                        <td colSpan={6} className="py-12 px-6">
                          <div className="flex items-center justify-center">
                            <div className="text-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                              <p className="mt-2 text-sm text-gray-600">Loading submissions...</p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ) : submissions.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 px-6">
                          <div className="text-center">
                            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
                            <p className="text-gray-600">Get started by uploading your first compliance document.</p>
                          </div>
                        </td>
                      </tr>
                    ) : (
                      submissions.map((submission) => (
                        <tr key={submission.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <FileText className="w-4 h-4 text-blue-600" />
                              </div>
                              <span className="text-sm font-medium text-gray-900">{submission.title}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <Badge className={getStatusColor(mapSubmissionStatus(submission.status_code))}>
                              {mapSubmissionStatus(submission.status_code).replace('_', ' ').toUpperCase()}
                            </Badge>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-900">{submission.fiscal_year}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-900">{formatDate(submission.created_at)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="text-sm text-gray-900">{formatDate(submission.updated_at)}</div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <Link href={`/dashboard/${submission.document_type_id}?year=${submission.fiscal_year}`}>
                                <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                                  <Eye className="w-4 h-4" />
                                </Button>
                              </Link>
                              <Button variant="outline" size="sm" className="h-8 w-8 p-0">
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-red-600 hover:text-red-700">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>


        </main>
      </div>
    </div>
  )
}
