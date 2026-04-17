import React, { useEffect, useState, useCallback } from 'react';
import { cropAPI } from '../utils/api';
import { Card, Badge, Button, Modal, FormField, Input, Select, ProgressBar, Loader, Empty } from '../components/UI';
import toast from 'react-hot-toast';

const STAGES = ['Seedling', 'Vegetative', 'Flowering', 'Grain Filling', 'Ripening', 'Harvested'];
const TYPES = ['Cereal', 'Vegetable', 'Fruit', 'Cash Crop', 'Pulse', 'Oilseed', 'Other'];
const STAGE_COLOR = { Seedling: 'sky', Vegetative: 'green', Flowering: 'amber', 'Grain Filling': 'amber', Ripening: 'coral', Harvested: 'gray' };

const emptyForm = { name: '', cropType: 'Cereal', plantingDate: '', harvestDate: '', growthStage: 'Seedling', field: '', notes: '' };

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editCrop, setEditCrop] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCrops = useCallback(async () => {
    try {
      const res = await cropAPI.getAll();
      setCrops(res.data.crops);
    } catch { toast.error('Failed to load crops'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCrops(); }, [fetchCrops]);

  const openAdd = () => {
    setEditCrop(null);
    setForm({ ...emptyForm, plantingDate: new Date().toISOString().split('T')[0] });
    setModalOpen(true);
  };

  const openEdit = (crop) => {
    setEditCrop(crop);
    setForm({
      name: crop.name, cropType: crop.cropType,
      plantingDate: crop.plantingDate?.split('T')[0] || '',
      harvestDate: crop.harvestDate?.split('T')[0] || '',
      growthStage: crop.growthStage, field: crop.field, notes: crop.notes,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.cropType || !form.plantingDate) {
      return toast.error('Name, type and planting date are required');
    }
    setSaving(true);
    try {
      if (editCrop) {
        await cropAPI.update(editCrop._id, form);
        toast.success('Crop updated');
      } else {
        await cropAPI.create(form);
        toast.success('Crop added!');
      }
      setModalOpen(false);
      fetchCrops();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save crop');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this crop?')) return;
    try {
      await cropAPI.delete(id);
      toast.success('Crop removed');
      fetchCrops();
    } catch { toast.error('Failed to delete crop'); }
  };

  const calcProgress = (crop) => {
    if (!crop.plantingDate || !crop.harvestDate) return 0;
    const total = new Date(crop.harvestDate) - new Date(crop.plantingDate);
    const elapsed = Date.now() - new Date(crop.plantingDate);
    return Math.max(0, Math.min(100, Math.round((elapsed / total) * 100)));
  };

  const daysLeft = (crop) => {
    if (!crop.harvestDate) return null;
    return Math.ceil((new Date(crop.harvestDate) - Date.now()) / 86400000);
  };

  if (loading) return <Loader text="Loading crops..." />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>Crop Management</h1>
          <p style={{ fontSize: 14, color: '#6a9460' }}>Track growth stages, planting and harvest schedules</p>
        </div>
        <Button onClick={openAdd}>+ Add Crop</Button>
      </div>

      {crops.length === 0 ? (
        <Empty icon="🌾" message="No crops added yet." action={<Button onClick={openAdd}>Add your first crop</Button>} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
          {crops.map((crop) => {
            const pct = calcProgress(crop);
            const days = daysLeft(crop);
            return (
              <Card key={crop._id} style={{ cursor: 'default' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#d4edd0' }}>{crop.name}</div>
                    <div style={{ fontSize: 12, color: '#6a9460', marginTop: 2 }}>{crop.cropType}</div>
                  </div>
                  <Badge color={STAGE_COLOR[crop.growthStage] || 'green'}>{crop.growthStage}</Badge>
                </div>
                <div style={{ fontSize: 12, color: '#a8c9a0' }}>
                  {[
                    ['🌱 Planted', crop.plantingDate?.split('T')[0] || '—'],
                    ['🌾 Harvest', crop.harvestDate?.split('T')[0] || '—'],
                    days !== null ? ['⏱ Days left', days > 0 ? `${days} days` : 'Overdue'] : null,
                    ['📍 Field', crop.field || '—'],
                  ].filter(Boolean).map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0' }}>
                      <span>{k}</span>
                      <span style={{ color: k === '⏱ Days left' && days !== null && days < 15 ? '#f5a08a' : '#e8f5e0', fontWeight: 500 }}>{v}</span>
                    </div>
                  ))}
                </div>
                <ProgressBar pct={pct} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                  <span style={{ fontSize: 11, color: '#6a9460' }}>Growth progress</span>
                  <span style={{ fontSize: 11, color: '#6a9460' }}>{pct}%</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 14, justifyContent: 'flex-end' }}>
                  <Button variant="outline" size="sm" onClick={() => openEdit(crop)}>Edit</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(crop._id)}>Remove</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editCrop ? 'Edit Crop' : 'Add New Crop'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Crop Name">
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Paddy IR-36" />
          </FormField>
          <FormField label="Crop Type">
            <Select value={form.cropType} onChange={(e) => setForm({ ...form, cropType: e.target.value })}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Planting Date">
            <Input type="date" value={form.plantingDate} onChange={(e) => setForm({ ...form, plantingDate: e.target.value })} />
          </FormField>
          <FormField label="Expected Harvest">
            <Input type="date" value={form.harvestDate} onChange={(e) => setForm({ ...form, harvestDate: e.target.value })} />
          </FormField>
          <FormField label="Growth Stage">
            <Select value={form.growthStage} onChange={(e) => setForm({ ...form, growthStage: e.target.value })}>
              {STAGES.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
          <FormField label="Field / Area">
            <Input value={form.field} onChange={(e) => setForm({ ...form, field: e.target.value })} placeholder="e.g. Field A – 2 acres" />
          </FormField>
        </div>
        <FormField label="Notes">
          <Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes..." />
        </FormField>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Crop'}</Button>
        </div>
      </Modal>
    </div>
  );
}
