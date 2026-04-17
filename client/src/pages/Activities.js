import React, { useEffect, useState, useCallback } from 'react';
import { activityAPI, cropAPI } from '../utils/api';
import { Card, Badge, Button, Modal, FormField, Input, Select, Table, Tr, Td, Loader, Empty } from '../components/UI';
import toast from 'react-hot-toast';

const STATUS_COLOR = { Completed: 'green', Pending: 'amber', Scheduled: 'sky' };
const ACTIVITY_TYPES = [
  'Watering', 'Fertilizing', 'Pesticide Spray', 'Weeding',
  'Harvesting', 'Ploughing', 'Sowing', 'Inspection', 'Other',
];
const emptyForm = { cropId: '', activityType: 'Watering', date: '', description: '', status: 'Pending' };

export default function Activities() {
  const [activities, setActivities] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [actRes, cropRes] = await Promise.all([
        activityAPI.getAll(),
        cropAPI.getAll(),
      ]);
      setActivities(actRes.data.activities);
      setCrops(cropRes.data.crops);
    } catch {
      toast.error('Failed to load activities');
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
    if (!form.cropId || !form.activityType) {
      return toast.error('Crop and activity type are required');
    }
    setSaving(true);
    try {
      await activityAPI.create(form);
      toast.success('Activity logged!');
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this activity?')) return;
    try {
      await activityAPI.delete(id);
      toast.success('Activity deleted');
      loadData();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleStatusToggle = async (activity) => {
    const next =
      activity.status === 'Pending' ? 'Completed'
      : activity.status === 'Scheduled' ? 'Pending'
      : 'Pending';
    try {
      await activityAPI.update(activity._id, { status: next });
      loadData();
    } catch {
      toast.error('Update failed');
    }
  };

  if (loading) return <Loader text="Loading activities..." />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
            Activity Log
          </h1>
          <p style={{ fontSize: 14, color: '#6a9460' }}>Record and track all farming activities</p>
        </div>
        <Button onClick={openAdd}>+ Log Activity</Button>
      </div>

      <Card>
        {activities.length === 0 ? (
          <Empty
            icon="📋"
            message="No activities logged yet."
            action={<Button onClick={openAdd}>Log first activity</Button>}
          />
        ) : (
          <Table headers={['Date', 'Crop', 'Activity', 'Description', 'Status', 'Actions']}>
            {activities.map((a) => (
              <Tr key={a._id}>
                <Td>{new Date(a.date).toLocaleDateString()}</Td>
                <Td bold>{a.cropName}</Td>
                <Td>{a.activityType}</Td>
                <Td style={{ maxWidth: 180, fontSize: 13 }}>{a.description || '—'}</Td>
                <Td>
                  <span
                    onClick={() => handleStatusToggle(a)}
                    style={{ cursor: 'pointer' }}
                    title="Click to toggle status"
                  >
                    <Badge color={STATUS_COLOR[a.status] || 'green'}>{a.status}</Badge>
                  </span>
                </Td>
                <Td>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(a._id)}>
                    Delete
                  </Button>
                </Td>
              </Tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Log Activity">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <FormField label="Date">
            <Input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </FormField>
          <FormField label="Crop">
            <Select
              value={form.cropId}
              onChange={(e) => setForm({ ...form, cropId: e.target.value })}
            >
              {crops.length === 0
                ? <option value="">No crops — add crops first</option>
                : crops.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)
              }
            </Select>
          </FormField>
          <FormField label="Activity Type">
            <Select
              value={form.activityType}
              onChange={(e) => setForm({ ...form, activityType: e.target.value })}
            >
              {ACTIVITY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </FormField>
          <FormField label="Status">
            <Select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              {['Completed', 'Pending', 'Scheduled'].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </FormField>
        </div>
        <FormField label="Description">
          <Input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe the activity..."
          />
        </FormField>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
          <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Activity'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
