import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
import PageHeader from "../../components/PageHeader.jsx";
import GlassPanel from "../../components/GlassPanel.jsx";
import GlassCalendar from "../../components/GlassCalendar.jsx";
import LoadingState from "../../components/LoadingState.jsx";
import {
  createConsultationRecord,
  updateConsultationRecord,
  getRecordByAppointment,
  createPrescription,
  getIssuedPrescriptions,
} from "../../services/doctorService.js";
import { getLocalTodayIso } from "../../utils/constants.js";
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
  const [showFollowUpCal, setShowFollowUpCal] = useState(false);
  const [medicines, setMedicines] = useState([{ ...EMPTY_MEDICINE }]);
  const [existingRecordId, setExistingRecordId] = useState(null);
  const [hasExistingPrescription, setHasExistingPrescription] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      getRecordByAppointment(appointmentId).catch(() => null),
      getIssuedPrescriptions().catch(() => []),
    ])
      .then(([existingRec, issuedRxList]) => {
        if (!isMounted) return;
        if (existingRec) {
          setExistingRecordId(existingRec.id);
          setRecord({
            symptoms: existingRec.symptoms || "",
            diagnosis: existingRec.diagnosis || "",
            treatment: existingRec.treatment || "",
            notes: existingRec.notes || "",
            followUpDate: existingRec.followUpDate || existingRec.follow_up_date || "",
          });
        }
        const existingRx = (issuedRxList || []).find((rx) => rx.appointment_id === appointmentId);
        if (existingRx) {
          setHasExistingPrescription(true);
          if (existingRx.medicines?.length > 0) {
            setMedicines(
              existingRx.medicines.map((m) => ({
                name: m.name || "",
                dosage: m.dosage || "",
                frequency: m.frequency || "",
                duration: m.duration || "",
                instructions: m.instructions || "",
              }))
            );
          }
        }
      })
      .finally(() => isMounted && setIsLoading(false));
    return () => {
      isMounted = false;
    };
  }, [appointmentId]);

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
    setError("");
    const incompleteMedicine = medicines.some(
      (m) => !m.name.trim() && (m.dosage.trim() || m.frequency.trim() || m.duration.trim() || m.instructions.trim())
    );
    if (incompleteMedicine) {
      setError("Please enter a medicine name for each filled prescription item, or remove blank rows.");
      return;
    }

    setIsSaving(true);
    try {
      if (existingRecordId) {
        await updateConsultationRecord(existingRecordId, record);
      } else {
        const created = await createConsultationRecord(appointmentId, record);
        if (created?.id) setExistingRecordId(created.id);
      }

      const validMedicines = medicines.filter((m) => m.name.trim());
      if (validMedicines.length > 0 && !hasExistingPrescription) {
        await createPrescription(appointmentId, { medicines: validMedicines });
        setHasExistingPrescription(true);
      }

      navigate(`/doctor/appointments/${appointmentId}`);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail) && detail[0]?.msg
          ? detail[0].msg
          : "Failed to record consultation. Please check the inputs."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) return <LoadingState label="Loading consultation chart..." />;

  const todayStr = getLocalTodayIso();

  return (
    <div className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 rounded-xl border border-[#6BA3BE]/25 bg-[#032F30]/65 px-3.5 py-2 text-sm font-semibold text-[#E4F0F5] backdrop-blur-md transition-colors hover:border-[#0C969C] hover:bg-[#0A7075]/40 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Appointment
      </button>

      <PageHeader
        title="Clinical Consultation"
        subtitle="Record diagnosis, treatment protocols, patient advice, and optional digital prescriptions."
      />

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-400/35 bg-rose-500/15 p-4 text-xs font-semibold text-rose-100 shadow-glass-sm">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" />
          <span>{error}</span>
        </div>
      )}

      {/* Consultation Record Card */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-7" tone="strong" className="space-y-5">
          <div className="flex items-center gap-2.5 border-b border-[#6BA3BE]/20 pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A7075] to-[#0C969C] text-white shadow-teal-glow">
              <Stethoscope className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-base font-bold text-white">
              Clinical Observations &amp; Diagnosis
            </h2>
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
              <label
                htmlFor="notes"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]"
              >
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

            {/* Modern Follow-up Date Picker */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#B8CDD7]">
                Follow-up Date (optional)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowFollowUpCal((o) => !o)}
                  className="input-field flex flex-1 items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-[#6BA3BE]" />
                    <span className={record.followUpDate ? "text-white" : "text-[#89AAB9]/75"}>
                      {record.followUpDate || "Select follow-up date"}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-[#0C969C]">
                    {showFollowUpCal ? "Hide calendar" : "Choose"}
                  </span>
                </button>
                {record.followUpDate && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setRecord((r) => ({ ...r, followUpDate: "" }))}
                  >
                    Clear
                  </Button>
                )}
              </div>

              <AnimatePresence>
                {showFollowUpCal && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 overflow-hidden"
                  >
                    <GlassCalendar
                      compact
                      value={record.followUpDate}
                      minDate={todayStr}
                      onChange={(d) => {
                        setRecord((r) => ({ ...r, followUpDate: d }));
                        setShowFollowUpCal(false);
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </GlassPanel>
      </motion.div>

      {/* Prescription Builder Card */}
      <motion.div initial="hidden" animate="visible" variants={fadeInUp}>
        <GlassPanel padding="p-6 sm:p-7" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#6BA3BE]/20 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#6BA3BE]/30 bg-[#274D60]/55 text-[#6BA3BE]">
                <Pill className="h-4.5 w-4.5" />
              </div>
              <h2 className="text-base font-bold text-white">
                Digital Prescription (Optional)
              </h2>
            </div>
            <Button
              type="button"
              variant="secondary"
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
                className="space-y-4 rounded-2xl border border-[#6BA3BE]/20 bg-[#031716]/50 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0C969C]">
                    Item #{index + 1}
                  </span>
                  {medicines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicine(index)}
                      className="flex items-center gap-1 text-xs font-semibold text-rose-300 hover:text-rose-200"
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
        </GlassPanel>
      </motion.div>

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
          {isSaving
            ? "Saving consultation..."
            : existingRecordId
            ? "Update Consultation Record"
            : "Save Consultation Record"}
        </Button>
      </div>
    </div>
  );
}
