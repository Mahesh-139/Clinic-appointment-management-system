import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Stethoscope,
  Pill,
  Plus,
  Trash2,
  Save,
  Calendar,
  AlertCircle,
} from "lucide-react";
import Input from "../../components/Input.jsx";
import Button from "../../components/Button.jsx";
import {
  createConsultationRecord,
  createPrescription,
} from "../../services/doctorService.js";
import { fadeInUp } from "../../components/animations/variants.js";

const EMPTY_MEDICINE = { name: "", dosage: "", frequency: "", duration: "", instructions: "" };

export default function Consultation() {
  const { appointmentId } = useParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState({
    symptoms: "",
    diagnosis: "",
    treatment: "",
    notes: "",
    followUpDate: "",
  });
  const [medicines, setMedicines] = useState([{ ...EMPTY_MEDICINE }]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  function updateRecordField(field) {
    return (e) => setRecord((r) => ({ ...r, [field]: e.target.value }));
  }

  function updateMedicine(index, field, value) {
    setMedicines((meds) =>
      meds.map((med, i) => (i === index ? { ...med, [field]: value } : med))
    );
  }

  function addMedicine() {
    setMedicines((meds) => [...meds, { ...EMPTY_MEDICINE }]);
  }

  function removeMedicine(index) {
    setMedicines((meds) => meds.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setIsSaving(true);
    setError("");
    try {
      await createConsultationRecord(appointmentId, record);

      const validMedicines = medicines.filter((m) => m.name.trim());
      if (validMedicines.length > 0) {
        await createPrescription(appointmentId, { medicines: validMedicines });
      }

      navigate(`/doctor/appointments/${appointmentId}`);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to record consultation. Please check the inputs.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Appointment
      </button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Clinical Consultation</h1>
        <p className="mt-1 text-sm text-slate-500">
          Record diagnosis, treatment protocols, patient advice, and optional digital prescriptions.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Consultation Record Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md space-y-5"
      >
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="h-5 w-5 text-clinic-600" />
          <h2 className="text-base font-bold text-slate-900">Clinical Observations &amp; Diagnosis</h2>
        </div>

        <div className="space-y-4">
          <Input
            id="symptoms"
            label="Presenting Symptoms"
            placeholder="e.g. Fever for 3 days, dry cough, mild fatigue"
            value={record.symptoms}
            onChange={updateRecordField("symptoms")}
          />
          <Input
            id="diagnosis"
            label="Primary Diagnosis"
            placeholder="e.g. Acute upper respiratory tract infection"
            value={record.diagnosis}
            onChange={updateRecordField("diagnosis")}
          />
          <Input
            id="treatment"
            label="Recommended Treatment Plan"
            placeholder="e.g. Hydration, antipyretics, 5 days rest"
            value={record.treatment}
            onChange={updateRecordField("treatment")}
          />
          <div>
            <label htmlFor="notes" className="mb-2 block text-sm font-medium text-slate-700">
              Doctor's Advice &amp; Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Lifestyle guidance, dietary recommendations, warning signs to watch for"
              value={record.notes}
              onChange={updateRecordField("notes")}
              className="input-field resize-none"
            />
          </div>
          <Input
            id="followUpDate"
            label="Follow-up Date (optional)"
            type="date"
            value={record.followUpDate}
            onChange={updateRecordField("followUpDate")}
            leftIcon={<Calendar className="h-4 w-4" />}
          />
        </div>
      </motion.div>

      {/* Prescription Builder Card */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={fadeInUp}
        className="rounded-3xl border border-white/60 bg-white/85 p-7 shadow-glass backdrop-blur-md space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Pill className="h-5 w-5 text-clinic-600" />
            <h2 className="text-base font-bold text-slate-900">Digital Prescription (Optional)</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={addMedicine}
          >
            Add Medicine
          </Button>
        </div>

        <div className="space-y-4">
          {medicines.map((med, index) => (
            <div
              key={index}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-clinic-700">
                  Item #{index + 1}
                </span>
                {medicines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedicine(index)}
                    className="flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  id={`med-name-${index}`}
                  label="Medicine Name"
                  placeholder="e.g. Amoxicillin"
                  value={med.name}
                  onChange={(e) => updateMedicine(index, "name", e.target.value)}
                />
                <Input
                  id={`med-dosage-${index}`}
                  label="Dosage"
                  placeholder="e.g. 500 mg"
                  value={med.dosage}
                  onChange={(e) => updateMedicine(index, "dosage", e.target.value)}
                />
                <Input
                  id={`med-frequency-${index}`}
                  label="Frequency"
                  placeholder="e.g. Twice daily (BID)"
                  value={med.frequency}
                  onChange={(e) => updateMedicine(index, "frequency", e.target.value)}
                />
                <Input
                  id={`med-duration-${index}`}
                  label="Duration"
                  placeholder="e.g. 7 days"
                  value={med.duration}
                  onChange={(e) => updateMedicine(index, "duration", e.target.value)}
                />
              </div>

              <Input
                id={`med-instructions-${index}`}
                label="Instructions"
                placeholder="e.g. Take with meals"
                value={med.instructions}
                onChange={(e) => updateMedicine(index, "instructions", e.target.value)}
              />
            </div>
          ))}
        </div>
      </motion.div>

      {/* Save Button */}
      <div className="pt-2">
        <Button
          variant="primary"
          size="lg"
          className="w-full justify-center"
          loading={isSaving}
          disabled={isSaving}
          onClick={handleSave}
          leftIcon={<Save className="h-4 w-4" />}
        >
          {isSaving ? "Saving consultation..." : "Save Consultation Record"}
        </Button>
      </div>
    </div>
  );
}
