import React, { useEffect, useState, useCallback } from 'react';
import { resourceAPI, cropAPI } from '../utils/api';
import { Card, Badge, Button, Modal, FormField, Input, Select, Table, Tr, Td, Loader, Empty } from '../components/UI';
import toast from 'react-hot-toast';

const RES_TYPES = ['Water', 'Fertilizer (NPK)', 'Fertilizer (Urea)', 'Pesticide', 'Herbicide', 'Other'];
const RES_TYPE_COLOR = {
  'Water': 'sky',
  'Fertilizer (NPK)': 'green',
  'Fertilizer (Urea)': 'green',
  'Pesticide': 'coral',
  'Herbicide': 'amber',
  'Other': 'gray',
};
const UNITS = ['L', 'kg', 'g', 'ml', 'bags', 'units'];
const emptyForm = { cropId: '', type: 'Water', quantity: '', unit: 'L', date: '', notes: '' };

export default function Resources() {
  const [resources, setResources] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [resRes, cropRes] = await Promise.all([
        resourceAPI.getAll(),
        cropAPI.getAll(),
      ]);
      setResources(resRes.data.resources);
      setCrops(cropRes.data.crops);
    } catch {
      toast.error('Failed to load resources');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openAdd = () => {
    setForm({
      ...emptyForm,
      date: new Date().toISOString().split('T')[0],
      cropId: crops[0]?._id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.type || !form.quantity) {
      return toast.error('Resource type and quantity are required');
    }
    setSaving(true);
    try {
      await resourceAPI.create(form);
      toast.success('Resource usage saved!');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await resourceAPI.delete(id);
      toast.success('Record deleted');
      loadData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <Loader text="Loading resources..." />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
            Resource Management
          </h1>
          <p style={{ fontSize: 14, color: '#6a9460' }}>Track fertilizers, pesticides, and water usage</p>
        </div>
        <Button onClick={openAdd}>+ Add Usage</Button>
      </div>

      {/* Summary stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: '1.5rem' }}>
        {[
          { label: 'Total Records', value: resources.length, color: '#d4edd0' },
          { label: 'Water Entries', value: resources.filter(r => r.type === 'Water').length, color: '#8ecce0' },
          { label: 'Fertilizer Entries', value: resources.filter(r => r.type.startsWith('Fertilizer')).length, color: '#f5d07a' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: '#152b18', border: '1px solid #2a5430', borderRadius: 12, padding: '1rem' }}>
            <div style={{ fontSize: 12, color: '#6a9460', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              {label}
            </div>
            <div style={{ fontSize: 26, fontFamily: 'Georgia, serif', color }}>{value}</div>
          </div>
        ))}
      </div>

      <Card>
        {resources.length === 0 ? (
          <Empty
            icon="💧"
            message="No resource usage recorded yet."
            action={<Button onClick={openAdd}>Record first usage</Button>}
          />
        ) : (
          <Table headers={['Date', 'Type', 'Quantity', 'Crop', 'Notes', 'Action']}>
            {resources.map((r) => (
              <Tr key={r._id}>
                <Td>{new Date(r.date).toLocaleDateString()}</Td>
                <Td>
                  <Badge color={RES_TYPE_COLOR[r.type] || 'gray'}>{r.type}</Badge>
                </Td>
                <Td bold>{r.quantity} {r.unit}</Td>
                <Td>{r.cropName || '—'}</Td>
                <Td style={{ fontSize: 13 }}>{r.notes || '—'}</Td>
                <Td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(r._id)}>
                    Delete
                  </Button>
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Resource Usage">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Date">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </FormField>
          <FormField label="Resource Type">
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
            >
              {RES_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Quantity">
            <Input
              type="number"
              value={form.quantity}
              onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              placeholder="e.g. 200"
            />
          </FormField>
          <FormField label="Unit">
            <Select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
            >
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </Select>
          </FormField>
          <FormField label="Crop (optional)">
            <Select
              value={form.cropId}
              onChange={(e) => setForm({ ...form, cropId: e.target.value })}
            >
              <option value="">General / All crops</option>
              {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Select>
          </FormField>
        </div>
        <FormField label="Notes">
          <Input
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Optional notes..."
          />
        </FormField>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Usage'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
