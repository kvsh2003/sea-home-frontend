import axios from 'axios';
import { API_BASE_URL } from '../config/api';
import { getAuthToken } from '../config/environment';

export interface Payment {
  _id: string;
  id?: string; // Alias for _id (from backend transform)
  userId: string;
  propertyId?: string;
  propertyName?: string;
  paymentType: 'rent' | 'utilities' | 'maintenance' | 'deposit' | 'initial_cost' | 'other';
  type?: 'rent' | 'utilities' | 'maintenance' | 'deposit' | 'initial_cost' | 'other'; // Alias for paymentType (from backend transform)
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  paymentMethod?: string;
  transactionId?: string;
  paidDate?: string;
  monthlyRentDetails?: {
    rent: number;
    maintenanceFee?: number;
    utilities?: number;
    totalMonthlyAmount: number;
    month: string;
    year: number;
  };
  initialCostDetails?: {
    deposit: number;
    keyMoney?: number;
    agencyFee?: number;
    guaranteeFee?: number;
    fireInsurance?: number;
    otherFees?: number;
    totalInitialCost: number;
  };
  description?: string;
  notes?: string;
  sentBy?: {
    _id: string;
    name: string;
    email: string;
  };
  sentAt?: string;
  invoiceUrl?: string;
  receiptUrl?: string;
  createdAt: string;
  updatedAt: string;
}

class PaymentService {
  private getAuthHeaders() {
    const token = getAuthToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  }

  async getMyPayments(): Promise<{ success: boolean; data: Payment[]; message?: string }> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/payments/my-payments`,
        { headers: this.getAuthHeaders() }
      );
      return response.data;
    } catch (error: any) {
      console.error('Payment service error:', error);
      // If it's a 404 or no payments found, return success with empty array
      if (error.response?.status === 404) {
        return { success: true, data: [] };
      }
      // Re-throw the error so the component can handle it
      throw error;
    }
  }

  async updatePaymentStatus(
    paymentId: string,
    status: 'pending' | 'paid' | 'overdue' | 'cancelled',
    paymentMethod?: string,
    transactionId?: string
  ): Promise<{ success: boolean; data: Payment }> {
    const response = await axios.put(
      `${API_BASE_URL}/payments/${paymentId}/status`,
      { status, paymentMethod, transactionId },
      { headers: this.getAuthHeaders() }
    );
    return response.data;
  }
}

const paymentService = new PaymentService();
export default paymentService;

