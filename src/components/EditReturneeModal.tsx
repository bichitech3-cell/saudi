import React, { useState } from 'react';
import { ReturneeRecord } from '../types';
import { updateReturneeRecord } from '../utils/api';
import { X, Save, Loader2, AlertCircle, CheckCircle2, User, CreditCard } from 'lucide-react';

interface EditReturneeModalProps {
  returnee: ReturneeRecord;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: ReturneeRecord) => void;
}

export const EditReturneeModal: React.FC<EditReturneeModalProps> = ({
  returnee,
  isOpen,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<ReturneeRecord>(() => JSON.parse(JSON.stringify(returnee)));
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.personal?.surname?.trim() || !formData.personal?.firstName?.trim()) {
      setErrorMsg('Surname and First Name are required.');
      return;
    }

    const passportNo = (formData.passportNumber || formData.saudiHistory?.passportNumber || '').trim();
    if (!passportNo) {
      setErrorMsg('Passport Number is required.');
      return;
    }

    const payload: ReturneeRecord = {
      ...formData,
      id: returnee.id,
      passportNumber: passportNo.toUpperCase(),
      personal: {
        ...formData.personal,
        surname: formData.personal.surname.trim(),
        firstName: formData.personal.firstName.trim(),
        otherNames: (formData.personal.otherNames || '').trim(),
      },
      saudiHistory: {
        ...(formData.saudiHistory || {}),
        passportNumber: passportNo.toUpperCase(),
      },
    };

    setLoading(true);
    try {
      const saved = await updateReturneeRecord(returnee.id, payload);
      setSuccessMsg('Returnee record updated successfully!');
      setTimeout(() => {
        onSave(saved);
        onClose();
      }, 700);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update returnee record. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 my-6 flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-teal-800 text-white px-6 py-4 flex justify-between items-center shrink-0">
          <div>
            <h3 className="font-bold text-lg flex items-center">
              Edit Returned Citizen Record
            </h3>
            <p className="text-xs text-teal-100 font-mono">
              Returnee ID: <span className="text-amber-300 font-bold">{returnee.id}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-teal-100 hover:text-white p-1 rounded-lg hover:bg-teal-900 transition-colors cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-grow text-xs">
          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-red-600 p-3.5 rounded-xl flex items-center space-x-3 text-red-800 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3.5 rounded-xl flex items-center space-x-3 text-emerald-800 font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Gender (Jinsi) *
              </label>
              <select
                value={formData.personal?.gender || 'Male'}
                onChange={e => setFormData({
                  ...formData,
                  personal: { ...formData.personal, gender: e.target.value as any }
                })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-teal-600"
              >
                <option value="Male">Male (Namiji)</option>
                <option value="Female">Female (Mace)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Surname (Sunan Iyali) *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.personal?.surname || ''}
                  onChange={e => setFormData({
                    ...formData,
                    personal: { ...formData.personal, surname: e.target.value }
                  })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-teal-600"
                  placeholder="e.g. Ibrahim"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                First Name (Sunan Farko) *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.personal?.firstName || ''}
                  onChange={e => setFormData({
                    ...formData,
                    personal: { ...formData.personal, firstName: e.target.value }
                  })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-teal-600"
                  placeholder="e.g. Idris"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Other Names (Sauran Suna) <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={formData.personal?.otherNames || ''}
                  onChange={e => setFormData({
                    ...formData,
                    personal: { ...formData.personal, otherNames: e.target.value }
                  })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-teal-600"
                  placeholder="e.g. Bello"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-800 mb-1">
                Passport Number (Lambar Fasfo) *
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-teal-700 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.passportNumber || formData.saudiHistory?.passportNumber || ''}
                  onChange={e => {
                    const val = e.target.value;
                    setFormData({
                      ...formData,
                      passportNumber: val,
                      saudiHistory: { ...(formData.saudiHistory || {}), passportNumber: val }
                    });
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-teal-300 bg-teal-50/30 font-mono font-bold tracking-wider uppercase focus:ring-2 focus:ring-teal-600"
                  placeholder="e.g. A01234567"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold shadow flex items-center transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-2 animate-spin" /> Saving Changes...
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5 mr-1.5" /> Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
