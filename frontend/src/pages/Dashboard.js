import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { toast } from 'sonner';
import { LogOut, Users, Plus, Upload, Download, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [siteColors, setSiteColors] = useState({});
  const [loading, setLoading] = useState(true);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const chartRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    assigned_to: '',
    state: 'New',
    start_date: '',
    target_date: '',
    site: '',
    type: 'Owner'
  });

  useEffect(() => {
    loadProjects();
    loadSiteColors();
    // Poll for updates every 3 seconds
    const interval = setInterval(() => {
      loadProjects();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const loadProjects = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/projects`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProjects(response.data.sort((a, b) => a.title.localeCompare(b.title)));
      setLoading(false);
    } catch (error) {
      console.error('Error loading projects:', error);
      setLoading(false);
    }
  };

  const loadSiteColors = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/sites/colors`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const colorMap = {};
      response.data.forEach(sc => {
        colorMap[sc.site] = sc.color;
      });
      setSiteColors(colorMap);
    } catch (error) {
      console.error('Error loading site colors:', error);
    }
  };

  const handleAddProject = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API}/projects`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Project added successfully');
      setShowAddDialog(false);
      resetForm();
      loadProjects();
      loadSiteColors();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add project');
    }
  };

  const handleEditProject = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${API}/projects/${editingProject.id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Project updated successfully');
      setShowEditDialog(false);
      setEditingProject(null);
      resetForm();
      loadProjects();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Project deleted successfully');
      loadProjects();
      loadSiteColors();
    } catch (error) {
      toast.error('Failed to delete project');
    }
  };

  const openEditDialog = (project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      assigned_to: project.assigned_to,
      state: project.state,
      start_date: project.start_date,
      target_date: project.target_date,
      site: project.site,
      type: project.type
    });
    setShowEditDialog(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      assigned_to: '',
      state: 'New',
      start_date: '',
      target_date: '',
      site: '',
      type: 'Owner'
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API}/projects/upload`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      toast.success(response.data.message);
      loadProjects();
      loadSiteColors();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to upload file');
    }
  };

  const exportToPDF = async () => {
    try {
      const element = chartRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#0a0a0b',
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`roadmap-${currentYear}.pdf`);
      toast.success('PDF exported successfully');
    } catch (error) {
      toast.error('Failed to export PDF');
    }
  };

  const exportToJPG = async () => {
    try {
      const element = chartRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#0a0a0b',
        logging: false
      });
      
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `roadmap-${currentYear}.jpg`;
        link.click();
        URL.revokeObjectURL(url);
        toast.success('JPG exported successfully');
      }, 'image/jpeg', 0.95);
    } catch (error) {
      toast.error('Failed to export JPG');
    }
  };

  const parseDate = (dateStr) => {
    const [day, month, year] = dateStr.split('/');
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  };

  const formatDateForInput = (dateStr) => {
    const [day, month, year] = dateStr.split('/');
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  };

  const formatDateToDDMMYYYY = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const getMonthPosition = (date, year) => {
    const projectDate = parseDate(date);
    const projectYear = projectDate.getFullYear();
    
    if (projectYear !== year) return null;
    
    const month = projectDate.getMonth();
    return month;
  };

  const calculateBarPosition = (project, year) => {
    const startMonth = getMonthPosition(project.start_date, year);
    const endMonth = getMonthPosition(project.target_date, year);
    
    if (startMonth === null && endMonth === null) return null;
    
    const start = startMonth !== null ? startMonth : 0;
    const end = endMonth !== null ? endMonth : 11;
    
    const leftPercent = (start / 12) * 100;
    const widthPercent = ((end - start + 1) / 12) * 100;
    
    return { left: leftPercent, width: widthPercent };
  };

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  const filteredProjects = projects.filter(project => {
    const startYear = parseDate(project.start_date).getFullYear();
    const endYear = parseDate(project.target_date).getFullYear();
    return startYear === currentYear || endYear === currentYear;
  });

  const uniqueSites = [...new Set(projects.map(p => p.site))].sort();

  if (loading) {
    return <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center text-white">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white" data-testid="dashboard-page">
      {/* Header */}
      <div className="bg-[#18181b] border-b border-[#27272a] sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                Project Roadmap {currentYear}
              </h1>
              <p className="text-sm text-[#a1a1aa] mt-1">{filteredProjects.length} projects</p>
            </div>
            
            <div className="flex items-center gap-3">
              <span className="text-sm text-[#a1a1aa]">{user.name}</span>
              
              {user.role === 'admin' && (
                <Button
                  onClick={() => navigate('/users')}
                  data-testid="users-button"
                  variant="outline"
                  className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a] hover:border-[#52525b]"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Users
                </Button>
              )}
              
              <Button
                onClick={onLogout}
                data-testid="logout-button"
                variant="outline"
                className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a] hover:border-[#52525b]"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="max-w-[1800px] mx-auto px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            {user.role === 'admin' && (
              <>
                <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
                  <DialogTrigger asChild>
                    <Button data-testid="add-project-button" className="bg-[#3b82f6] hover:bg-[#2563eb] text-white">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Project
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-[#18181b] border-[#27272a] text-white max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-xl font-semibold">Add New Project</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleAddProject} className="space-y-4 mt-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                          <Label>Project Title</Label>
                          <Input
                            data-testid="project-title-input"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                            className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                          />
                        </div>
                        <div>
                          <Label>Assigned To</Label>
                          <Input
                            data-testid="assigned-to-input"
                            value={formData.assigned_to}
                            onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                            required
                            className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                          />
                        </div>
                        <div>
                          <Label>Site</Label>
                          <Input
                            data-testid="site-input"
                            value={formData.site}
                            onChange={(e) => setFormData({ ...formData, site: e.target.value })}
                            required
                            className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                          />
                        </div>
                        <div>
                          <Label>State</Label>
                          <Select value={formData.state} onValueChange={(value) => setFormData({ ...formData, state: value })}>
                            <SelectTrigger data-testid="state-select" className="bg-[#0a0a0b] border-[#3f3f46] text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-[#18181b] border-[#3f3f46] text-white">
                              <SelectItem value="New">New</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="On Hold">On Hold</SelectItem>
                              <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Type</Label>
                          <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                            <SelectTrigger data-testid="type-select" className="bg-[#0a0a0b] border-[#3f3f46] text-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-[#18181b] border-[#3f3f46] text-white">
                              <SelectItem value="Owner">Owner</SelectItem>
                              <SelectItem value="Support">Support</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Start Date</Label>
                          <Input
                            data-testid="start-date-input"
                            type="date"
                            value={formData.start_date ? formatDateForInput(formData.start_date) : ''}
                            onChange={(e) => setFormData({ ...formData, start_date: formatDateToDDMMYYYY(e.target.value) })}
                            required
                            className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                          />
                        </div>
                        <div>
                          <Label>Target Date</Label>
                          <Input
                            data-testid="target-date-input"
                            type="date"
                            value={formData.target_date ? formatDateForInput(formData.target_date) : ''}
                            onChange={(e) => setFormData({ ...formData, target_date: formatDateToDDMMYYYY(e.target.value) })}
                            required
                            className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-3 mt-6">
                        <Button type="button" variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }} className="bg-transparent border-[#3f3f46] text-white hover:bg-[#27272a]">
                          Cancel
                        </Button>
                        <Button type="submit" data-testid="save-project-button" className="bg-[#3b82f6] hover:bg-[#2563eb] text-white">
                          Add Project
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>

                <Button data-testid="upload-csv-button" variant="outline" className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a] hover:border-[#52525b] relative">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload CSV/Excel
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </Button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={exportToJPG} data-testid="export-jpg-button" variant="outline" className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a] hover:border-[#52525b]">
              <Download className="h-4 w-4 mr-2" />
              Export JPG
            </Button>
            <Button onClick={exportToPDF} data-testid="export-pdf-button" variant="outline" className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a] hover:border-[#52525b]">
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Year Navigation */}
        <div className="flex items-center justify-center gap-4 mb-6">
          <Button
            onClick={() => setCurrentYear(currentYear - 1)}
            data-testid="previous-year-button"
            variant="outline"
            size="sm"
            className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-lg font-semibold px-6 py-2 bg-[#18181b] border border-[#3f3f46] rounded-lg">
            {currentYear}
          </span>
          <Button
            onClick={() => setCurrentYear(currentYear + 1)}
            data-testid="next-year-button"
            variant="outline"
            size="sm"
            className="bg-[#18181b] border-[#3f3f46] text-white hover:bg-[#27272a]"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Roadmap Chart */}
        <div ref={chartRef} className="bg-[#18181b] border border-[#27272a] rounded-xl p-6" data-testid="roadmap-chart">
          <div className="flex gap-6">
            {/* Project List */}
            <div className="w-80 flex-shrink-0 space-y-2">
              <div className="h-12 flex items-center px-4 font-semibold text-[#a1a1aa] text-sm border-b border-[#27272a]">
                <span className="flex-1">PROJECT</span>
                {user.role === 'admin' && <span className="w-20">ACTIONS</span>}
              </div>
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  data-testid={`project-${project.id}`}
                  className="flex items-center gap-3 p-4 bg-[#0a0a0b] border border-[#27272a] rounded-lg hover:border-[#3f3f46]"
                >
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm truncate" title={project.title}>
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#a1a1aa] truncate" title={project.assigned_to}>
                      {project.assigned_to}
                    </p>
                  </div>
                  {user.role === 'admin' && (
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => openEditDialog(project)}
                        data-testid={`edit-project-${project.id}`}
                        className="p-2 hover:bg-[#27272a] rounded transition-colors"
                      >
                        <Edit2 className="h-4 w-4 text-[#3b82f6]" />
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project.id)}
                        data-testid={`delete-project-${project.id}`}
                        className="p-2 hover:bg-[#27272a] rounded transition-colors"
                      >
                        <Trash2 className="h-4 w-4 text-[#ef4444]" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Timeline Chart */}
            <div className="flex-1 overflow-hidden">
              {/* Month Headers */}
              <div className="h-12 flex border-b border-[#27272a]">
                {months.map((month, idx) => (
                  <div
                    key={idx}
                    className="flex-1 text-center text-sm font-medium text-[#a1a1aa] flex items-center justify-center border-r border-[#27272a] last:border-r-0"
                  >
                    {month}
                  </div>
                ))}
              </div>

              {/* Timeline Bars */}
              <div className="space-y-2 pt-2">
                {filteredProjects.map((project) => {
                  const barPosition = calculateBarPosition(project, currentYear);
                  const color = siteColors[project.site] || '#3b82f6';
                  
                  return (
                    <div key={project.id} className="h-[72px] relative">
                      <div className="absolute inset-0 flex">
                        {months.map((_, idx) => (
                          <div key={idx} className="flex-1 border-r border-[#27272a] last:border-r-0" />
                        ))}
                      </div>
                      {barPosition && (
                        <div
                          data-testid={`timeline-bar-${project.id}`}
                          className="absolute top-3 h-16 rounded-lg flex items-center justify-center px-3 shadow-lg"
                          style={{
                            left: `${barPosition.left}%`,
                            width: `${barPosition.width}%`,
                            backgroundColor: color,
                            minWidth: '60px'
                          }}
                        >
                          <span className="text-xs font-medium text-white truncate" title={project.title}>
                            {project.title}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-8 pt-6 border-t border-[#27272a]">
            <h3 className="text-sm font-semibold text-[#a1a1aa] mb-3">SITES</h3>
            <div className="flex flex-wrap gap-4">
              {uniqueSites.map((site) => (
                <div key={site} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: siteColors[site] || '#3b82f6' }}
                  />
                  <span className="text-sm text-white">{site}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Dialog */}
      {editingProject && (
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="bg-[#18181b] border-[#27272a] text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Edit Project</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditProject} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Project Title</Label>
                  <Input
                    data-testid="edit-project-title-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                  />
                </div>
                <div>
                  <Label>Assigned To</Label>
                  <Input
                    data-testid="edit-assigned-to-input"
                    value={formData.assigned_to}
                    onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
                    required
                    className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                  />
                </div>
                <div>
                  <Label>Site</Label>
                  <Input
                    data-testid="edit-site-input"
                    value={formData.site}
                    onChange={(e) => setFormData({ ...formData, site: e.target.value })}
                    required
                    className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                  />
                </div>
                <div>
                  <Label>State</Label>
                  <Select value={formData.state} onValueChange={(value) => setFormData({ ...formData, state: value })}>
                    <SelectTrigger data-testid="edit-state-select" className="bg-[#0a0a0b] border-[#3f3f46] text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#3f3f46] text-white">
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="In Progress">In Progress</SelectItem>
                      <SelectItem value="On Hold">On Hold</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger data-testid="edit-type-select" className="bg-[#0a0a0b] border-[#3f3f46] text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-[#18181b] border-[#3f3f46] text-white">
                      <SelectItem value="Owner">Owner</SelectItem>
                      <SelectItem value="Support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Start Date</Label>
                  <Input
                    data-testid="edit-start-date-input"
                    type="date"
                    value={formData.start_date ? formatDateForInput(formData.start_date) : ''}
                    onChange={(e) => setFormData({ ...formData, start_date: formatDateToDDMMYYYY(e.target.value) })}
                    required
                    className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                  />
                </div>
                <div>
                  <Label>Target Date</Label>
                  <Input
                    data-testid="edit-target-date-input"
                    type="date"
                    value={formData.target_date ? formatDateForInput(formData.target_date) : ''}
                    onChange={(e) => setFormData({ ...formData, target_date: formatDateToDDMMYYYY(e.target.value) })}
                    required
                    className="bg-[#0a0a0b] border-[#3f3f46] text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button type="button" variant="outline" onClick={() => { setShowEditDialog(false); setEditingProject(null); resetForm(); }} className="bg-transparent border-[#3f3f46] text-white hover:bg-[#27272a]">
                  Cancel
                </Button>
                <Button type="submit" data-testid="update-project-button" className="bg-[#3b82f6] hover:bg-[#2563eb] text-white">
                  Update Project
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default Dashboard;