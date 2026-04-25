import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, Modal, TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DocumentPicker from 'react-native-document-picker';
import { CLOUDINARY_UPLOAD_URL, CLOUDINARY_CONFIG } from '../config/cloudinaryConfig';
import { saveDocumentRecord, getDocuments, deleteDocument } from '../services/firebaseService';

const DOC_CATEGORIES = [
  { label: 'Lab Report',        icon: '🧪', color: '#1565C0', bg: '#E3F2FD' },
  { label: 'Prescription',      icon: '💊', color: '#6A1B9A', bg: '#F3E5F5' },
  { label: 'Scan / X-Ray',      icon: '🩻', color: '#00838F', bg: '#E0F7FA' },
  { label: 'Discharge Summary', icon: '🏥', color: '#C62828', bg: '#FFEBEE' },
  { label: 'Insurance',         icon: '📋', color: '#2E7D32', bg: '#E8F5E9' },
  { label: 'Vaccination',       icon: '💉', color: '#E65100', bg: '#FFF3E0' },
  { label: 'Other',             icon: '📄', color: '#546E7A', bg: '#ECEFF1' },
];

const FILE_ICONS = {
  'application/pdf':  '📕',
  'image/jpeg':       '🖼️',
  'image/png':        '🖼️',
  'image/jpg':        '🖼️',
  'application/msword': '📘',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📘',
};

const formatSize = bytes => {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDate = seconds => {
  if (!seconds) return '';
  return new Date(seconds * 1000).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

export default function DocumentsScreen({ employee }) {
  const [docs,          setDocs]          = useState([]);
  const [loading,       setLoading]       = useState(true);
  const [uploading,     setUploading]     = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);
  const [selectedFile,  setSelectedFile]  = useState(null);
  const [selectedCat,   setSelectedCat]   = useState('');
  const [docName,       setDocName]       = useState('');
  const [filterCat,     setFilterCat]     = useState('All');

  useFocusEffect(useCallback(() => { loadDocs(); }, []));

  const loadDocs = async () => {
    setLoading(true);
    try {
      const data = await getDocuments(employee.employeeId);
      setDocs(data);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.pdf, DocumentPicker.types.images, DocumentPicker.types.doc, DocumentPicker.types.docx],
      });
      setSelectedFile(result);
      setDocName(result.name.replace(/\.[^/.]+$/, ''));
      setCategoryModal(true);
    } catch (e) {
      if (!DocumentPicker.isCancel(e)) Alert.alert('Error', e.message);
    }
  };

  const handleUpload = async () => {
    if (!selectedCat) return Alert.alert('Error', 'Please select a category');
    if (!docName.trim()) return Alert.alert('Error', 'Please enter a document name');
    setUploading(true);
    setCategoryModal(false);
    try {
      // Upload to Cloudinary via REST API
      const formData = new FormData();
      formData.append('file', {
        uri:  selectedFile.uri,
        type: selectedFile.type || 'application/octet-stream',
        name: selectedFile.name,
      });
      formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
      formData.append('folder', `wellness/${employee.employeeId}`);

      const response = await fetch(CLOUDINARY_UPLOAD_URL, {
        method: 'POST',
        body:   formData,
      });
      const result = await response.json();
      if (result.error) throw new Error(result.error.message);

      // Save record to Firestore
      await saveDocumentRecord(employee.employeeId, {
        name:        docName.trim(),
        category:    selectedCat,
        fileName:    selectedFile.name,
        fileType:    selectedFile.type,
        fileSize:    selectedFile.size,
        downloadURL: result.secure_url,
        publicId:    result.public_id,
      });

      setSelectedFile(null);
      setSelectedCat('');
      setDocName('');
      await loadDocs();
      Alert.alert('Success', 'Document uploaded successfully!');
    } catch (e) {
      Alert.alert('Upload Failed', e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = doc => {
    Alert.alert('Delete Document', `Delete "${doc.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteDocument(doc.id);
            setDocs(prev => prev.filter(d => d.id !== doc.id));
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const categories = ['All', ...DOC_CATEGORIES.map(c => c.label)];
  const filtered = filterCat === 'All' ? docs : docs.filter(d => d.category === filterCat);
  const getCatConfig = label => DOC_CATEGORIES.find(c => c.label === label) || DOC_CATEGORIES[6];

  const renderDoc = ({ item }) => {
    const cat = getCatConfig(item.category);
    const fileIcon = FILE_ICONS[item.fileType] || '📄';
    return (
      <View style={styles.docCard}>
        <View style={[styles.docIconWrap, { backgroundColor: cat.bg }]}>
          <Text style={styles.docIcon}>{cat.icon}</Text>
        </View>
        <View style={styles.docInfo}>
          <Text style={styles.docName} numberOfLines={1}>{item.name}</Text>
          <View style={styles.docMeta}>
            <View style={[styles.catBadge, { backgroundColor: cat.bg }]}>
              <Text style={[styles.catBadgeText, { color: cat.color }]}>{item.category}</Text>
            </View>
            <Text style={styles.docSize}>{fileIcon} {formatSize(item.fileSize)}</Text>
          </View>
          <Text style={styles.docDate}>📅 {formatDate(item.uploadedAt?.seconds)}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
          <Text style={styles.deleteBtnText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>

      {/* Stats Header */}
      <View style={styles.statsHeader}>
        <View style={styles.statItem}>
          <Text style={styles.statCount}>{docs.length}</Text>
          <Text style={styles.statLabel}>Total Docs</Text>
        </View>
        {DOC_CATEGORIES.slice(0, 3).map(c => (
          <View key={c.label} style={styles.statItem}>
            <Text style={styles.statCount}>{docs.filter(d => d.category === c.label).length}</Text>
            <Text style={styles.statLabel}>{c.icon} {c.label.split(' ')[0]}</Text>
          </View>
        ))}
      </View>

      {/* Category Filter */}
      <View style={styles.filterWrap}>
        <FlatList
          data={categories}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item}
          contentContainerStyle={{ paddingHorizontal: 12, gap: 8 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterChip, filterCat === item && styles.filterChipActive]}
              onPress={() => setFilterCat(item)}
            >
              <Text style={[styles.filterChipText, filterCat === item && styles.filterChipTextActive]}>
                {item === 'All' ? '📁 All' : `${getCatConfig(item).icon} ${item}`}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Upload Progress */}
      {uploading && (
        <View style={styles.uploadingBanner}>
          <ActivityIndicator color="#fff" size="small" />
          <Text style={styles.uploadingText}>Uploading document...</Text>
        </View>
      )}

      {/* Document List */}
      {loading ? (
        <ActivityIndicator style={styles.center} size="large" color="#1565C0" />
      ) : filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📂</Text>
          <Text style={styles.emptyTitle}>No documents found</Text>
          <Text style={styles.emptySubtitle}>Upload your medical documents below</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={renderDoc}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Upload FAB */}
      <TouchableOpacity style={styles.fab} onPress={pickDocument} disabled={uploading}>
        <Text style={styles.fabText}>📤 Upload Document</Text>
      </TouchableOpacity>

      {/* Category & Name Modal */}
      <Modal visible={categoryModal} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setCategoryModal(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Document Details</Text>

            {/* File info */}
            {selectedFile && (
              <View style={styles.filePreview}>
                <Text style={styles.filePreviewIcon}>{FILE_ICONS[selectedFile.type] || '📄'}</Text>
                <View>
                  <Text style={styles.filePreviewName} numberOfLines={1}>{selectedFile.name}</Text>
                  <Text style={styles.filePreviewSize}>{formatSize(selectedFile.size)}</Text>
                </View>
              </View>
            )}

            {/* Document Name */}
            <Text style={styles.modalLabel}>Document Name *</Text>
            <TextInput
              style={styles.modalInput}
              value={docName}
              onChangeText={setDocName}
              placeholder="e.g. Blood Test Report - June 2025"
            />

            {/* Category */}
            <Text style={styles.modalLabel}>Category *</Text>
            <View style={styles.catGrid}>
              {DOC_CATEGORIES.map(c => (
                <TouchableOpacity
                  key={c.label}
                  style={[styles.catChip, selectedCat === c.label && { backgroundColor: c.color, borderColor: c.color }]}
                  onPress={() => setSelectedCat(c.label)}
                >
                  <Text style={styles.catChipIcon}>{c.icon}</Text>
                  <Text style={[styles.catChipText, selectedCat === c.label && { color: '#fff' }]}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.uploadBtn, (!selectedCat || !docName.trim()) && styles.uploadBtnDisabled]}
              onPress={handleUpload}
              disabled={!selectedCat || !docName.trim()}
            >
              <Text style={styles.uploadBtnText}>📤 Upload Now</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:            { flex: 1, backgroundColor: '#faffff' },
  center:               { flex: 1, justifyContent: 'center', alignItems: 'center' },
  statsHeader:          { flexDirection: 'row', backgroundColor: '#1565C0', padding: 16, gap: 4 },
  statItem:             { flex: 1, alignItems: 'center' },
  statCount:            { fontSize: 22, fontWeight: '800', color: '#fff' },
  statLabel:            { fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 2, textAlign: 'center' },
  filterWrap:           { backgroundColor: '#fff', paddingVertical: 10, elevation: 1 },
  filterChip:           { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#f0f4f8', borderWidth: 1, borderColor: '#e0e0e0' },
  filterChipActive:     { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  filterChipText:       { fontSize: 12, color: '#555', fontWeight: '600' },
  filterChipTextActive: { color: '#fff' },
  uploadingBanner:      { backgroundColor: '#1565C0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10 },
  uploadingText:        { color: '#fff', fontWeight: '600', fontSize: 13 },
  docCard:              { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 12, elevation: 2 },
  docIconWrap:          { width: 50, height: 50, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  docIcon:              { fontSize: 26 },
  docInfo:              { flex: 1 },
  docName:              { fontSize: 14, fontWeight: '700', color: '#1a1a1a', marginBottom: 4 },
  docMeta:              { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  catBadge:             { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  catBadgeText:         { fontSize: 10, fontWeight: '700' },
  docSize:              { fontSize: 11, color: '#888' },
  docDate:              { fontSize: 11, color: '#aaa' },
  deleteBtn:            { padding: 8 },
  deleteBtnText:        { fontSize: 20 },
  emptyState:           { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon:            { fontSize: 60, marginBottom: 16 },
  emptyTitle:           { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8 },
  emptySubtitle:        { fontSize: 13, color: '#888', textAlign: 'center' },
  fab:                  { position: 'absolute', bottom: 24, left: 24, right: 24, backgroundColor: '#1565C0', borderRadius: 30, padding: 16, alignItems: 'center', elevation: 6 },
  fabText:              { color: '#fff', fontSize: 15, fontWeight: '700' },
  modalOverlay:         { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet:           { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40 },
  modalTitle:           { fontSize: 17, fontWeight: '700', color: '#1a1a1a', marginBottom: 16, textAlign: 'center' },
  filePreview:          { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#f0f4f8', borderRadius: 12, padding: 12, marginBottom: 16 },
  filePreviewIcon:      { fontSize: 32 },
  filePreviewName:      { fontSize: 13, fontWeight: '600', color: '#1a1a1a', maxWidth: 220 },
  filePreviewSize:      { fontSize: 11, color: '#888', marginTop: 2 },
  modalLabel:           { fontSize: 12, fontWeight: '700', color: '#555', marginBottom: 8 },
  modalInput:           { backgroundColor: '#f8f9fa', borderRadius: 10, padding: 12, fontSize: 14, borderWidth: 1, borderColor: '#eee', marginBottom: 14 },
  catGrid:              { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  catChip:              { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f8f9fa', borderWidth: 1.5, borderColor: '#e0e0e0' },
  catChipIcon:          { fontSize: 14 },
  catChipText:          { fontSize: 12, color: '#555', fontWeight: '600' },
  uploadBtn:            { backgroundColor: '#1565C0', borderRadius: 12, padding: 16, alignItems: 'center' },
  uploadBtnDisabled:    { backgroundColor: '#90CAF9' },
  uploadBtnText:        { color: '#fff', fontSize: 15, fontWeight: '700' },
});
