"use client";

import React, { useState, useEffect } from "react";
import { useMockAuthStore, MockRole } from "../stores/useMockAuthStore";
import { Settings, X, Shield, Building2 } from "lucide-react";

const ROLES: MockRole[] = ["Admin", "Manager", "User", "Guest"];
const MOCK_INSTITUTIONS = [
  { code: "seoul", name: "서울시청" },
  { code: "school_a", name: "A 초등학교" },
  { code: "school_b", name: "B 중학교" },
  { code: "org_c", name: "C 기관" },
];

export function RoleSwitcherHarness() {
  const {
    isActive,
    role,
    institutionCode,
    setMockSession,
    clearMockSession,
  } = useMockAuthStore();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState<MockRole>(role || "Guest");
  const [selectedInstitution, setSelectedInstitution] = useState<string>(
    institutionCode || MOCK_INSTITUTIONS[0].code
  );

  // Hydration 처리를 위해 클라이언트 사이드 마운트 확인
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  if (process.env.NODE_ENV !== "development") {
    return null; // 프로덕션에서는 렌더링하지 않음
  }

  const handleApply = () => {
    setMockSession(selectedRole, selectedInstitution);
    window.location.reload(); // 상태 초기화를 위해 새로고침
  };

  const handleClear = () => {
    clearMockSession();
    window.location.reload();
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-[9999] flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-transform hover:scale-105"
        title="Open Auth Harness"
      >
        <Settings size={24} />
        {isActive && (
          <span className="absolute right-0 top-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-slate-900" />
        )}
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-[9999] w-80 rounded-lg border border-slate-200 bg-white p-4 shadow-2xl">
      <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-2">
        <h3 className="flex items-center gap-2 font-semibold text-slate-800">
          <Settings size={18} />
          Auth Harness {isActive && <span className="rounded bg-green-100 px-1.5 py-0.5 text-xs text-green-700">Active</span>}
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Shield size={16} /> Role
          </label>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value as MockRole)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <Building2 size={16} /> Institution
          </label>
          <select
            value={selectedInstitution}
            onChange={(e) => setSelectedInstitution(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {MOCK_INSTITUTIONS.map((inst) => (
              <option key={inst.code} value={inst.code}>
                {inst.name} ({inst.code})
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={handleApply}
            className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Apply Mock
          </button>
          <button
            onClick={handleClear}
            disabled={!isActive}
            className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
}
