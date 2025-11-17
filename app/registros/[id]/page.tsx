"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { supabase } from "@/src/lib/supabaseClient";
import { uploadDocument } from "@/src/lib/uploadDocument";
import { url } from "inspector";
// import { uploadDocument } from "@/src/lib/uploadFile";


export default function EditContainerPage() {
  const router = useRouter();
  const params = useParams(); // ← CORRECTO EN NEXT 14
  const id = params?.id as string;

  const [loading, setLoading] = useState(false);
  const [loadingFetch, setLoadingFetch] = useState(true);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [form, setForm] = useState<any>({});

  // Archivos seleccionados nuevos
  const [files, setFiles] = useState<any>({
    bl_draft_file: null,
    swb_file: null,
    invoice_forwarder_file: null,
    contract_file: null,
    invoice_supplier_file: null,
    especification_supplier_file: null,
  });

  const handleChange = (name: string, value: any) => {
    setForm((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (key: string, file: File | null) => {
    setFiles((prev: any) => ({
      ...prev,
      [key]: file,
    }));
  };

  // ================================
  // Cargar registro existente
  // ================================
  useEffect(() => {
    async function fetchRecord() {
      try {
        const { data, error } = await supabase
          .from("containers_new")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        setForm(data);
      } catch (err: any) {
        setErrorMsg(err.message);
      } finally {
        setLoadingFetch(false);
      }
    }

    fetchRecord();
  }, [id]);

  // ================================
  // ACTUALIZAR REGISTRO
  // ================================
 const handleSubmit = async (e: any) => {
  e.preventDefault();
  setLoading(true);
  setErrorMsg(null);
  setSuccessMsg(null);

  try {
    let updatedUrls: any = {};

    console.log("🚀 Enviando actualización con:", form);

    // ========== BL DRAFT ==========
    if (files.bl_draft_file) {
      console.log("📤 Subiendo BL DRAFT...");
      updatedUrls.bl_draft_url = await uploadDocument(
        files.bl_draft_file,
        "BL_DRAFT",
        form.bl_number,
        form.container_number,
        form.batch,
        form.bl_draft_url
      );
    }

    // ========== SWB ==========
    if (files.swb_file) {
      console.log("📤 Subiendo SWB...");
      updatedUrls.swb_url = await uploadDocument(
        files.swb_file,
        "SWB",
        form.bl_number,
        form.container_number,
        form.batch,
        form.swb_url
      );
    }

    // ========== INVOICE FORWARDER ==========
    if (files.invoice_forwarder_file) {
      console.log("📤 Subiendo INVOICE FORWARDER...");
      updatedUrls.invoice_forwarder_url = await uploadDocument(
        files.invoice_forwarder_file,
        "INVOICE_FORWARDER",
        form.bl_number,
        form.container_number,
        form.batch,
        form.invoice_forwarder_url
      );
    }

    // ========== CONTRACT ==========
    if (files.contract_file) {
      console.log("📤 Subiendo CONTRACT...");
      updatedUrls.contract_url = await uploadDocument(
        files.contract_file,
        "CONTRACT",
        form.bl_number,
        form.container_number,
        form.batch,
        form.contract_url
      );
    }

    // ========== INVOICE SUPPLIER ==========
    if (files.invoice_supplier_file) {
      console.log("📤 Subiendo INVOICE SUPPLIER...");
      updatedUrls.invoice_supplier_url = await uploadDocument(
        files.invoice_supplier_file,
        "INVOICE_SUPPLIER",
        form.bl_number,
        form.container_number,
        form.batch,
        form.invoice_supplier_url
      );
    }

    // ========== ESPECIFICATION SUPPLIER ==========
    if (files.especification_supplier_file) {
      console.log("📤 Subiendo ESPECIFICATION SUPPLIER...");
      updatedUrls.especification_supplier = await uploadDocument(
        files.especification_supplier_file,
        "ESPECIFICATION_SUPPLIER",
        form.bl_number,
        form.container_number,
        form.batch,
        form.especification_supplier
      );
    }

    console.log("📝 updatedUrls:", updatedUrls);

    // === ACTUALIZAR REGISTRO ===
    const { error } = await supabase
      .from("containers_new")
      .update({
        ...form,
        ...updatedUrls,
      })
      .eq("id", id);

    if (error) {
      console.error("❌ ERROR en UPDATE:", error);
      setErrorMsg(error.message);
      return;
    }

    setSuccessMsg("Registro actualizado correctamente.");

    setTimeout(() => router.push("/registros"), 1200);

  } catch (err: any) {
    console.error("❌ ERROR en handleSubmit:", err);
    setErrorMsg(err.message);
  } finally {
    setLoading(false);
  }
};


  // ================================
  // RENDER INPUT
  // ================================
  const renderInput = (
    label: string,
    name: string,
    options?: { required?: boolean; type?: string; textarea?: boolean }
  ) => {
    const { required, type, textarea } = options || {};
    const value = form[name] ?? "";

    return (
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>

        {textarea ? (
          <textarea
            value={value}
            onChange={(e) => handleChange(name, e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:ring-2 focus:ring-blue-500"
          />
        ) : (
          <input
            type={type || "text"}
            value={value}
            onChange={(e) => handleChange(name, e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:ring-2 focus:ring-blue-500"
          />
        )}
      </div>
    );
  };

  if (loadingFetch) {
    return (
      <div className="text-center text-gray-600 mt-20 text-lg">
        Cargando datos...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="max-w-4xl mx-auto bg-white border border-gray-200 rounded-2xl shadow-lg p-8">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Editar contenedor #{id}
        </h2>

        {successMsg && (
          <div className="bg-green-50 border border-green-300 text-green-700 rounded-lg px-4 py-2 mb-4">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="bg-red-50 border border-red-300 text-red-700 rounded-lg px-4 py-2 mb-4">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* ==== ROWS ==== */}
          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("BL", "bl_number", { required: true })}
            {renderInput("CONTENEDOR", "container_number", { required: true })}
            {renderInput("BATCH", "batch", { required: true })}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("NUMBER OF PACKAGES", "number_of_packages")}
            {renderInput("WEIGHT PACKAGES (kg)", "weight_packages_kg")}
            {renderInput("TOTAL WEIGHT (Kg)", "total_weight_kg")}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("QUALITY", "quality")}
            {renderInput("BRAND", "brand")}
            {renderInput("DEPARTURE PORT", "departure_port")}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("DEPARTURE DATE", "departure_date", { type: "date" })}
            {renderInput("PORT OF ARRIVAL", "port_of_arrival")}
            {renderInput("POSSIBLE DATE OF ARRIVAL", "possible_date_of_arrival", {
              type: "date",
            })}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("IMPORTER CUBA", "importer_cuba")}
            {renderInput("INCONTERMS", "incoterms")}
            {renderInput("TOTAL PRICE (USD)", "total_price_usd")}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {renderInput("PRICE per t FOB (USD)", "price_per_t_fob_usd")}
            {renderInput("PRICE PER T FORWARDER (USD)", "price_per_t_forwarder_usd")}
            {renderInput("FORWARDING COMPANY", "forwarding_company")}
          </div>

          {renderInput("NUMBER CONTRACT", "number_contract")}
          {renderInput("SPECIFICATIONS", "specifications", { textarea: true })}
          {renderInput("ESPECIFICATION SUPPLIER", "especification_supplier", {
            textarea: true,
          })}

          {/* ===== ARCHIVOS ===== */}
          <h3 className="text-lg font-semibold text-gray-700 mt-6">
            Documentos cargados
          </h3>

          {[
            ["BL DRAFT", "bl_draft_url", "bl_draft_file"],
            ["SWB", "swb_url", "swb_file"],
            ["INVOICE FORWARDER", "invoice_forwarder_url", "invoice_forwarder_file"],
            ["CONTRACT", "contract_url", "contract_file"],
            ["INVOICE SUPPLIER", "invoice_supplier_url", "invoice_supplier_file"],
            [
              "ESPECIFICATION SUPPLIER",
              "especification_supplier",
              "especification_supplier_file",
            ],
          ].map(([label, urlKey, fileKey]: any) => (
            <div key={label} className="mb-3">
              <label className="text-sm font-medium text-gray-700">{label}</label>

              {form[urlKey] ? (
                <div className="mt-1 text-xs">
                  <a
                    href={form[urlKey]}
                    target="_blank"
                    className="text-blue-600 underline"
                  >
                    Ver archivo actual
                  </a>
                </div>
              ) : (
                <div className="text-xs text-gray-400">No cargado</div>
              )}

              <FileInput
                label={`Reemplazar archivo`}
                onChange={(file: File | null) => handleFileChange(fileKey, file)}
              />
            </div>
          ))}

          {/* === BOTONES === */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/registros")}
              className="px-4 py-2 rounded-lg border border-gray-300 text-sm hover:bg-gray-100"
              disabled={loading}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 rounded-lg bg-blue-600 text-white font-medium text-sm shadow-md transition 
                ${loading ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700"}`}
            >
              {loading ? "Guardando cambios..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/***************************
 * INPUT DE ARCHIVOS
 ***************************/
function FileInput({ label, onChange }: any) {
  return (
    <div className="flex flex-col gap-1 mt-1">
      <label className="text-sm text-gray-600">{label}</label>
      <input
        type="file"
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="w-full text-sm bg-white px-3 py-2 border border-gray-300 rounded-lg shadow-sm"
      />
    </div>
  );
}
