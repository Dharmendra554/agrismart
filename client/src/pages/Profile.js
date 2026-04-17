import React, { useEffect, useState } from 'react';
import { authAPI } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Card, Button, FormField, Input } from '../components/UI';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: '', farmName: '', location: '', landArea: '', primaryCrop: '',
  });
  const [pwForm, setPwForm] = useState({
    currentPassword: '', newPassword: '', confirm: '',
  });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        farmName: user.farmName || '',
        location: user.location || '',
        landArea: user.landArea || '',
        primaryCrop: user.primaryCrop || '',
      });
    }
  }, [user]);

  const handleProfileSave = async () => {
    if (!form.name) return toast.error('Name is required');
    setSaving(true);
    try {
      const res = await authAPI.updateProfile(form);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      return toast.error('Both fields are required');
    }
    if (pwForm.newPassword !== pwForm.confirm) {
      return toast.error('Passwords do not match');
    }
    if (pwForm.newPassword.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setChangingPw(true);
    try {
      await authAPI.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: 26, fontFamily: 'Georgia, serif', color: '#d4edd0', marginBottom: 4 }}>
          Farm Profile
        </h1>
        <p style={{ fontSize: 14, color: '#6a9460' }}>Manage your account and farm information</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Profile info */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: '1.5rem' }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%',
              background: '#3a7040', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 26, fontFamily: 'Georgia, serif',
              color: '#d4edd0', flexShrink: 0,
            }}>
              {user?.name?.[0]?.toUpperCase() || 'F'}
            </div>
            <div>
              <div style={{ fontSize: 18, fontFamily: 'Georgia, serif', color: '#d4edd0' }}>
                {user?.name}
              </div>
              <div style={{ fontSize: 13, color: '#6a9460', marginTop: 2 }}>{user?.email}</div>
              <div style={{ marginTop: 6, display: 'inline-block', padding: '2px 10px', borderRadius: 20, background: '#1e3d21', color: '#74b86e', border: '1px solid #2a5430', fontSize: 12 }}>
                Verified Farmer
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <FormField label="Full Name">
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </FormField>
            <FormField label="Farm Name">
              <Input
                value={form.farmName}
                onChange={(e) => setForm({ ...form, farmName: e.target.value })}
                placeholder="e.g. Sri Venkateshwara Farms"
              />
            </FormField>
            <FormField label="Location">
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Mangalagiri, AP"
              />
            </FormField>
            <FormField label="Land Area">
              <Input
                value={form.landArea}
                onChange={(e) => setForm({ ...form, landArea: e.target.value })}
                placeholder="e.g. 4.5 Acres"
              />
            </FormField>
            <FormField label="Primary Crop">
              <Input
                value={form.primaryCrop}
                onChange={(e) => setForm({ ...form, primaryCrop: e.target.value })}
                placeholder="e.g. Paddy"
              />
            </FormField>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <Button onClick={handleProfileSave} disabled={saving}>
              {saving ? 'Saving...' : 'Update Profile'}
            </Button>
          </div>
        </Card>

        {/* Change password */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 16 }}>
              Change Password
            </div>
            <FormField label="Current Password">
              <Input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
              />
            </FormField>
            <FormField label="New Password">
              <Input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                placeholder="Min 6 characters"
              />
            </FormField>
            <FormField label="Confirm New Password">
              <Input
                type="password"
                value={pwForm.confirm}
                onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                placeholder="Repeat new password"
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <Button onClick={handlePasswordChange} disabled={changingPw}>
                {changingPw ? 'Saving...' : 'Change Password'}
              </Button>
            </div>
          </Card>

          {/* Account info card */}
          <Card>
            <div style={{ fontSize: 16, fontFamily: 'Georgia, serif', color: '#a8d9a3', marginBottom: 12 }}>
              Account Info
            </div>
            {[
              ['Email', user?.email],
              ['Member since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—'],
              ['Role', user?.role || 'farmer'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1a2f1c', fontSize: 13 }}>
                <span style={{ color: '#6a9460' }}>{k}</span>
                <span style={{ color: '#e8f5e0', fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
}
