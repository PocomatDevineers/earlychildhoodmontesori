import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { del, get, patch, post } from "@/lib/api/client";

import { qk } from "@/lib/query/keys";
import type { ApiErrorShape, Envelope } from "@/types/api";
import { AdmissionApplication, CreateAdmissionPayload, ListAdmissionParams, ListAdmissionResponse, UpdateAdmissionPayload, UpdateAdmissionStatusPayload } from "@/types/adimission";
import { ENDPOINTS } from "@/lib/api/endPoints";


async function fetchList(params: ListAdmissionParams): Promise<ListAdmissionResponse> {
    const res = await get<Envelope<ListAdmissionResponse>>(ENDPOINTS.admissions.list, params);
    return res.data;
}

export function useAdmissionList(params: ListAdmissionParams) {
    return useQuery<ListAdmissionResponse, ApiErrorShape>({
        queryKey: qk.admissions.list(params),
        queryFn: () => fetchList(params),
        staleTime: 30_000,
        placeholderData: keepPreviousData,
    });
}

export function useCreateAdmission() {
    const qc = useQueryClient();
    return useMutation<AdmissionApplication, ApiErrorShape, CreateAdmissionPayload>({
        mutationFn: async (payload) => {
            const res = await post<Envelope<AdmissionApplication>>(
                ENDPOINTS.admissions.create,
                payload,
            );
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.admissions.root });
            qc.invalidateQueries({ queryKey: qk.overview.stats });
            toast.success("Application created");
        },
        onError: (err) => toast.error(err.message ?? "Failed to create application"),
    });
}

export function useUpdateAdmission() {
    const qc = useQueryClient();
    return useMutation<
        AdmissionApplication,
        ApiErrorShape,
        { id: string; payload: UpdateAdmissionPayload }
    >({
        mutationFn: async ({ id, payload }) => {
            const res = await patch<Envelope<AdmissionApplication>>(
                ENDPOINTS.admissions.update(id),
                payload,
            );
            return res.data;
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.admissions.root });
            toast.success("Application updated");
        },
        onError: (err) => toast.error(err.message ?? "Failed to update"),
    });
}

export function useUpdateAdmissionStatus() {
    const qc = useQueryClient();
    return useMutation<
        AdmissionApplication,
        ApiErrorShape,
        { id: string; payload: UpdateAdmissionStatusPayload }
    >({
        mutationFn: async ({ id, payload }) => {
            const res = await patch<Envelope<AdmissionApplication>>(
                ENDPOINTS.admissions.updateStatus(id),
                payload,
            );
            return res.data;
        },
        onSuccess: (_data, vars) => {
            qc.invalidateQueries({ queryKey: qk.admissions.root });
            qc.invalidateQueries({ queryKey: qk.overview.stats });
            toast.success(`Status set to ${vars.payload.status}`);
        },
        onError: (err) => toast.error(err.message ?? "Failed to update status"),
    });
}

export function useDeleteAdmission() {
    const qc = useQueryClient();
    return useMutation<void, ApiErrorShape, string>({
        mutationFn: async (id) => {
            await del(ENDPOINTS.admissions.remove(id));
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: qk.admissions.root });
            qc.invalidateQueries({ queryKey: qk.overview.stats });
            toast.success("Application removed");
        },
        onError: (err) => toast.error(err.message ?? "Failed to remove"),
    });
}