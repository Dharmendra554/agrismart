import React, { useEffect, useState, useCallback } from 'react';
import { irrigationAPI, cropAPI } from '../utils/api';
import { Card, Badge, Button, Modal, FormField, Input, Select, Table, Tr, Td, Loader, Empty } from '../components/UI';
import toast from 'react-hot-toast';

const STATUS_COLOR = {
  Upcoming: 'sky',
  'Due Today': 'coral',
  Completed: 'green',
  Overdue: 'coral',
};
const emptyForm = {
  cropId: '',
  nextDate: '',
  frequency: 'Daily',
  waterVolume: '',
  method: 'Drip',
  notes: '',
};

export default function Irrigation() {
  const [schedules, setSchedules] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [irrRes, cropRes] = await Promise.all([
        irrigationAPI.getAll(),
        cropAPI.getAll(),
      ]);
      setSchedules(irrRes.data.schedules);
      setCrops(cropRes.data.crops);
    } catch {
      toast.error('Failed to load irrigation schedules');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const openAdd = () => {
    setForm({
      ...emptyForm,
      nextDate: new Date().toISOString().split('T')[0],
      cropId: crops[0]?._id || '',
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.nextDate || !form.frequency || !form.waterVolume || !form.method) {
      return toast.error('Date, frequency, volume and method are required');
    }
    setSaving(true);
    try {
      await irrigationAPI.create(form);
      toast.success('Irrigation scheduled!');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this schedule?')) return;
    try {
      await irrigationAPI.delete(id);
      toast.success('Schedule removed');
      loadData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <Loader text="Loading schedules..." />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
            Irrigation Schedule
          </h1>
          <p style={{ fontSize: 14, color: '#6a9460' }}>Plan and track watering cycles for each field</p>
        </div>
        <Button onClick={openAdd}>+ Schedule</Button>
      </div>

      {/* Due Today banner */}
      {schedules.filter(s => s.status === 'Due Today' || s.status === 'Overdue').length > 0 && (
        <div style={{ background: '#2d1010', border: '1px solid #6a1a1a', borderRadius: 10, padding: '10px 16px', marginBottom: '1rem', fontSize: 13, color: '#f5a08a', display: 'flex', alignItems: 'center', gap: 10 }}>
          🚿 {schedules.filter(s => s.status === 'Due Today' || s.status === 'Overdue').length} irrigation
          {schedules.filter(s => s.status === 'Due Today' || s.status === 'Overdue').length > 1 ? 's' : ''} require attention today
        </div>
      )}

      <Card>
        {schedules.length === 0 ? (
          <Empty
            icon="🚿"
            message="No irrigation schedules yet."
            action={<Button onClick={openAdd}>Add first schedule</Button>}
          />
        ) : (
          <Table headers={['Crop', 'Next Date', 'Frequency', 'Volume (L)', 'Method', 'Status', 'Action']}>
            {schedules.map((s) => (
              <Tr key={s._id}>
                <Td bold>{s.cropName}</Td>
                <Td>{new Date(s.nextDate).toLocaleDateString()}</Td>
                <Td>{s.frequency}</Td>
                <Td>{s.waterVolume}</Td>
                <Td>{s.method}</Td>
                <Td>
                  <Badge color={STATUS_COLOR[s.status] || 'sky'}>{s.status}</Badge>
                </Td>
                <Td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(s._id)}>
                    Remove
                  </Button>
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule Irrigation">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Crop (optional)">
            <Select
              value={form.cropId}
              onChange={(e) => setForm({ ...form, cropId: e.target.value })}
            >
              <option value="">General / All fields</option>
              {crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </Select>
          </FormField>
          <FormField label="Next Date">
            <Input
              type="date"
              value={form.nextDate}
              onChange={(e) => setForm({ ...form, nextDate: e.target.value })}
            />
          </FormField>
          <FormField label="Frequency">
            <Select
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            >
              {['Daily', 'Every 2 Days', 'Every 3 Days', 'Weekly'].map((f) => (
                <option key={f}>{f}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Water Volume (L)">
            <Input
              type="number"
              value={form.waterVolume}
              onChange={(e) => setForm({ ...form, waterVolume: e.target.value })}
              placeholder="e.g. 500"
              min="1"
            />
          </FormField>
          <FormField label="Method">
            <Select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
            >
              {['Drip', 'Sprinkler', 'Flood', 'Furrow'].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Notes">
            <Input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Optional..."
            />
          </FormField>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Scheduling...' : 'Schedule'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
