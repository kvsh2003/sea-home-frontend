import axios from 'axios';
import { API_BASE_URL } from '../config/api';

export interface VisitRequest {
	_id: string;
	apartmentId: string;
	apartmentTitle: string;
	apartmentLocation: string;
	unitNumber?: string;
	userId: string;
	userName: string;
	userEmail: string;
	userPhone: string;
	preferredDate: string;
	preferredTime: string;
	additionalNotes?: string;
	status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
	companyId?: string;
	companyName?: string;
	createdAt: string;
	updatedAt?: string;
}

export interface CreateVisitRequest {
	apartmentId: string;
	apartmentTitle: string;
	apartmentLocation: string;
	unitNumber?: string;
	preferredDate: string;
	preferredTime: string;
	additionalNotes?: string;
	country?: string;
	targetUserId?: string;
	userName?: string;
	userEmail?: string;
	userPhone?: string;
}

class VisitRequestService {
	private getAuthHeaders() {
		const token = localStorage.getItem('seahome_token');
		return token ? { Authorization: `Bearer ${token}` } : {};
	}

	async createVisitRequest(data: CreateVisitRequest) {
		const response = await axios.post(`${API_BASE_URL}/visit-requests`, data, {
			headers: this.getAuthHeaders(),
		});
		return response.data;
	}

	async getMyVisitRequests() {
		const response = await axios.get(`${API_BASE_URL}/visit-requests/me`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; data?: VisitRequest[]; message?: string; requiresReauth?: boolean };
	}

	async getCompanyVisitRequests() {
		const response = await axios.get(`${API_BASE_URL}/visit-requests/company`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; data?: VisitRequest[]; message?: string; requiresReauth?: boolean };
	}

	async getAllVisitRequests() {
		const response = await axios.get(`${API_BASE_URL}/visit-requests/admin/all`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; data?: VisitRequest[]; message?: string; requiresReauth?: boolean };
	}

	async updateVisitRequestStatus(visitRequestId: string, status: VisitRequest['status']) {
		const response = await axios.patch(
			`${API_BASE_URL}/visit-requests/${visitRequestId}/status`,
			{ status },
			{ headers: this.getAuthHeaders() }
		);
		return response.data as { success: boolean; data?: VisitRequest; message?: string };
	}

	async updateVisitRequest(visitRequestId: string, updateData: Partial<CreateVisitRequest>) {
		const response = await axios.put(
			`${API_BASE_URL}/visit-requests/${visitRequestId}`,
			updateData,
			{ headers: this.getAuthHeaders() }
		);
		return response.data as { success: boolean; data?: VisitRequest; message?: string };
	}

	// Optional helpers (not currently used everywhere but useful)
	async getVisitRequestById(id: string) {
		const response = await axios.get(`${API_BASE_URL}/visit-requests/${id}`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; data?: VisitRequest; message?: string };
	}

	async getApartmentVisitRequests(apartmentId: string) {
		const response = await axios.get(`${API_BASE_URL}/visit-requests/apartment/${apartmentId}`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; data?: VisitRequest[]; message?: string };
	}

	async deleteVisitRequest(id: string) {
		const response = await axios.delete(`${API_BASE_URL}/visit-requests/${id}`, {
			headers: this.getAuthHeaders(),
		});
		return response.data as { success: boolean; message?: string };
	}
}

export default new VisitRequestService();


