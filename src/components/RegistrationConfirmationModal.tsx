import React, { useState } from 'react';
import { WorkerRecord } from '../types';
import { ShieldCheck, Printer, CheckCircle2, Copy, Check, X } from 'lucide-react';

interface ModalProps {
  worker: WorkerRecord;
  onClose: () => void;
}

export const RegistrationConfirmationModal: React.FC<ModalProps> = ({ worker, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(worker.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 my-8">
        {/* Modal Header */}
        <div className="bg-[#006A4E] text-white px-6 py-4 flex justify-between items-center print:hidden">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-lg">Registration Successful!</h3>
          </div>
          <button onClick={onClose} className="text-emerald-100 hover:text-white">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Printable Card Body */}
        <div className="p-8 space-y-6 print:p-0 print:m-0">
          <div className="text-center border-b border-slate-200 pb-6">
            <div className="w-16 h-16 rounded-2xl bg-[#006A4E] text-white flex items-center justify-center mx-auto mb-3 shadow-md">
              <ShieldCheck className="w-10 h-10 text-amber-400" />
            </div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">
              NIGERIAN WORKERS IN SAUDI ARABIA PORTAL
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              Official Worker Registration Certificate
            </p>
          </div>

          {/* Registration Number Highlight */}
          <div className="bg-emerald-50 border-2 border-[#006A4E]/40 p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-[#006A4E] font-bold uppercase tracking-wider">
                Your Automatic Registration Number
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-wider font-mono mt-1">
                {worker.id}
              </div>
              <p className="text-[11px] text-slate-600 mt-1">
                Save or write down this number. Use it anytime to check your status or log in.
              </p>
            </div>
            <div className="flex sm:flex-col items-end justify-between gap-2">
              <button
                onClick={handleCopyId}
                className="print:hidden bg-white hover:bg-emerald-100 text-[#006A4E] border border-[#006A4E]/30 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center shadow-sm transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 mr-1" />}
                {copied ? 'Copied!' : 'Copy Number'}
              </button>
              <div className="text-right">
                <span className="bg-emerald-600 text-white text-xs px-3 py-1 rounded-full font-bold">
                  {worker.status}
                </span>
                <div className="text-[11px] text-slate-500 mt-1">Date: {worker.registrationDate}</div>
              </div>
            </div>
          </div>

          {/* Personal & Travel Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">Personal Details</div>
              <div><strong className="text-slate-600">Full Name:</strong> {worker.personal.surname} {worker.personal.firstName} {worker.personal.otherNames}</div>
              <div><strong className="text-slate-600">Gender / DOB:</strong> {worker.personal.gender} ({worker.personal.dateOfBirth})</div>
              <div><strong className="text-slate-600">State of Origin:</strong> {worker.personal.stateOfOrigin} State ({worker.personal.lga} LGA)</div>
              <div><strong className="text-slate-600">Passport No:</strong> {worker.travel.passportNumber}</div>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
              <div className="font-bold text-slate-900 border-b border-slate-200 pb-1">Saudi Residence & Contact</div>
              <div><strong className="text-slate-600">Saudi Mobile:</strong> {worker.contact.primarySaudiMobile}</div>
              <div><strong className="text-slate-600">WhatsApp:</strong> {worker.contact.whatsappNumber}</div>
              <div><strong className="text-slate-600">Arrival Date:</strong> {worker.travel.dateOfArrival || 'N/A'}</div>
              <div><strong className="text-slate-600">Address:</strong> {worker.contact.saudiAddress}, {worker.contact.city}</div>
            </div>
          </div>

          {/* Next of Kin Summary */}
          <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 text-xs space-y-2">
            <div className="font-bold text-amber-900 border-b border-amber-200 pb-1">Primary Next of Kin (Nigeria)</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div><strong className="text-amber-800">Name:</strong> {worker.nextOfKin.fullName} ({worker.nextOfKin.relationship})</div>
              <div><strong className="text-amber-800">Phone:</strong> {worker.nextOfKin.primaryPhone}</div>
              <div><strong className="text-amber-800">Address:</strong> {worker.nextOfKin.residentialAddress}, {worker.nextOfKin.stateOfResidence} State</div>
              <div><strong className="text-amber-800">WhatsApp:</strong> {worker.nextOfKin.whatsappNumber}</div>
            </div>
          </div>

          {/* Official Stamp Box */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-200 text-xs text-slate-500">
            <div>
              <p>Keep this registration number secure. You will need it for welfare requests.</p>
            </div>
            <div className="text-right border-2 border-dashed border-[#006A4E] p-3 rounded-lg text-[#006A4E] font-bold">
              OFFICIAL VERIFICATION SEAL
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-3 pt-4 print:hidden">
            <button
              onClick={handlePrint}
              className="bg-[#006A4E] hover:bg-[#00553E] text-white px-6 py-2.5 rounded-xl font-bold flex items-center text-sm shadow"
            >
              <Printer className="w-4 h-4 mr-2" /> Print / Save Certificate
            </button>
            <button
              onClick={onClose}
              className="bg-slate-200 hover:bg-slate-300 text-slate-800 px-6 py-2.5 rounded-xl font-bold text-sm"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
