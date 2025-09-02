import React, { useState, useEffect } from 'react';
import { Upload, File, Image, X, Download, Eye, Trash2, Camera, FileText, Activity } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { PatientAttachment, PatientPhoto } from '../../types/clinical';

interface PatientAttachmentsProps {
  patientId: string;
  patientName: string;
}

export default function PatientAttachments({ patientId, patientName }: PatientAttachmentsProps) {
  const [attachments, setAttachments] = useState<PatientAttachment[]>([]);
  const [photos, setPhotos] = useState<PatientPhoto[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('document');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    files: [] as File[],
    category: 'document',
    description: ''
  });

  const categories = [
    { value: 'document', label: 'Documentos', icon: FileText, color: 'blue' },
    { value: 'exam', label: 'Exames', icon: Activity, color: 'green' },
    { value: 'xray', label: 'Radiografias', icon: Image, color: 'purple' },
    { value: 'photo', label: 'Fotos', icon: Camera, color: 'pink' },
    { value: 'other', label: 'Outros', icon: File, color: 'gray' }
  ];

  useEffect(() => {
    if (patientId) {
      loadAttachments();
    }
  }, [patientId]);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      const [attachmentsData, photosData] = await Promise.all([
        FinancialService.getPatientAttachments(patientId),
        FinancialService.getPatientPhotos(patientId)
      ]);
      setAttachments(attachmentsData);
      setPhotos(photosData);
    } catch (error) {
      console.error('Erro ao carregar anexos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (uploadForm.files.length === 0) {
      alert('Selecione pelo menos um arquivo');
      return;
    }

    try {
      setUploading(true);
      
      for (const file of uploadForm.files) {
        // Simular upload (em produção, usar Supabase Storage)
        const mockAttachment: PatientAttachment = {
          id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          tenant_id: 'current-tenant',
          patient_id: patientId,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          file_path: `/uploads/patients/${patientId}/${file.name}`,
          category: uploadForm.category as any,
          description: uploadForm.description,
          uploaded_by: 'current-user',
          is_active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        // Em produção, fazer upload real
        // const uploadResult = await FinancialService.uploadPatientAttachment(patientId, file, uploadForm);
        
        setAttachments(prev => [...prev, mockAttachment]);
      }

      setShowUploadModal(false);
      setUploadForm({
        files: [],
        category: 'document',
        description: ''
      });
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este anexo?')) {
      try {
        await FinancialService.deletePatientAttachment(attachmentId);
        setAttachments(prev => prev.filter(att => att.id !== attachmentId));
      } catch (error) {
        console.error('Erro ao excluir anexo:', error);
      }
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith('image/')) return Image;
    if (fileType.includes('pdf')) return FileText;
    return File;
  };

  const getCategoryColor = (category: string) => {
    const categoryConfig = categories.find(c => c.value === category);
    return categoryConfig?.color || 'gray';
  };

  const filteredAttachments = selectedCategory === 'all' 
    ? attachments 
    : attachments.filter(att => att.category === selectedCategory);

  const profilePhoto = photos.find(photo => photo.is_profile_photo);

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Anexos e Documentos</h3>
            <p className="text-gray-600">Gerencie documentos, exames e fotos de {patientName}</p>
          </div>
          <button 
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Upload className="h-5 w-5" />
            <span>Upload</span>
          </button>
        </div>

        {/* Foto de perfil */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Foto de Perfil</h4>
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center overflow-hidden">
              {profilePhoto ? (
                <img 
                  src={profilePhoto.file_path} 
                  alt="Foto do paciente"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="h-8 w-8 text-gray-400" />
              )}
            </div>
            <div>
              <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg text-sm transition-colors">
                {profilePhoto ? 'Alterar Foto' : 'Adicionar Foto'}
              </button>
              {profilePhoto && (
                <button className="ml-2 text-red-600 hover:text-red-800 text-sm">
                  Remover
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filtros por categoria */}
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Todos ({attachments.length})
          </button>
          {categories.map(category => {
            const Icon = category.icon;
            const count = attachments.filter(att => att.category === category.value).length;
            
            return (
              <button
                key={category.value}
                onClick={() => setSelectedCategory(category.value)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2 ${
                  selectedCategory === category.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{category.label} ({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de anexos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAttachments.map((attachment) => {
          const FileIcon = getFileIcon(attachment.file_type);
          const categoryConfig = categories.find(c => c.value === attachment.category);
          
          return (
            <div key={attachment.id} className="bg-white p-4 rounded-xl border border-gray-200 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    getCategoryColor(attachment.category) === 'blue' ? 'bg-blue-100 text-blue-600' :
                    getCategoryColor(attachment.category) === 'green' ? 'bg-green-100 text-green-600' :
                    getCategoryColor(attachment.category) === 'purple' ? 'bg-purple-100 text-purple-600' :
                    getCategoryColor(attachment.category) === 'pink' ? 'bg-pink-100 text-pink-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    <FileIcon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{attachment.file_name}</p>
                    <p className="text-sm text-gray-500">{formatFileSize(attachment.file_size)}</p>
                  </div>
                </div>
                
                <div className="flex space-x-1">
                  <button 
                    onClick={() => {/* Download */}}
                    className="text-blue-600 hover:text-blue-800 p-1"
                    title="Download"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => {/* Visualizar */}}
                    className="text-green-600 hover:text-green-800 p-1"
                    title="Visualizar"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteAttachment(attachment.id)}
                    className="text-red-600 hover:text-red-800 p-1"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    getCategoryColor(attachment.category) === 'blue' ? 'bg-blue-100 text-blue-800' :
                    getCategoryColor(attachment.category) === 'green' ? 'bg-green-100 text-green-800' :
                    getCategoryColor(attachment.category) === 'purple' ? 'bg-purple-100 text-purple-800' :
                    getCategoryColor(attachment.category) === 'pink' ? 'bg-pink-100 text-pink-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {categoryConfig?.label}
                  </span>
                </div>
                
                {attachment.description && (
                  <p className="text-sm text-gray-600">{attachment.description}</p>
                )}
                
                <p className="text-xs text-gray-500">
                  Enviado em {new Date(attachment.created_at).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filteredAttachments.length === 0 && (
        <div className="text-center py-12">
          <Upload className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum anexo encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            Clique em "Upload" para adicionar documentos, exames ou fotos
          </p>
        </div>
      )}

      {/* Modal de upload */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Upload de Arquivos</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleFileUpload} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria *
                </label>
                <select
                  value={uploadForm.category}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Arquivos *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                  <input
                    type="file"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      setUploadForm(prev => ({ ...prev, files }));
                    }}
                    className="hidden"
                    id="file-upload"
                    accept="image/*,.pdf,.doc,.docx,.txt"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">
                      Clique para selecionar arquivos ou arraste aqui
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      Suporta: Imagens, PDF, DOC, DOCX, TXT
                    </p>
                  </label>
                </div>
                
                {uploadForm.files.length > 0 && (
                  <div className="mt-4 space-y-2">
                    <p className="text-sm font-medium text-gray-700">Arquivos selecionados:</p>
                    {uploadForm.files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{file.name}</span>
                        <span className="text-xs text-gray-500">{formatFileSize(file.size)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descreva o conteúdo dos arquivos..."
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={uploading || uploadForm.files.length === 0}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  {uploading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  <span>{uploading ? 'Enviando...' : 'Enviar Arquivos'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}