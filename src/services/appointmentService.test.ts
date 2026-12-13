import axios from "axios";
import { API_BASE_URL } from "../config/api";
import appointmentService from "./appointmentService";


jest.mock("axios", () => ({
  __esModule: true,
  default: {
    put: jest.fn(),
  },
}));


const mockPut = axios.put as jest.Mock;

describe("appointmentService status operations", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.setItem("seahome_token", "test-token");
    mockPut.mockResolvedValue({ data: { success: true } });
  });

  it("confirms an appointment through the backend confirm route", async () => {
    await appointmentService.updateAppointmentStatus(
      "appointment-1",
      "confirmed",
    );

    expect(mockPut).toHaveBeenCalledWith(
      `${API_BASE_URL}/appointments/appointment-1/confirm`,
      {},
      { headers: { Authorization: "Bearer test-token" } },
    );
  });

  it("cancels an appointment through the backend cancel route", async () => {
    await appointmentService.updateAppointmentStatus(
      "appointment-1",
      "cancelled",
    );

    expect(mockPut).toHaveBeenCalledWith(
      `${API_BASE_URL}/appointments/appointment-1/cancel`,
      {},
      { headers: { Authorization: "Bearer test-token" } },
    );
  });

  it("uses the cancel route instead of soft-deleting when cancelling", async () => {
    await appointmentService.cancelAppointment("appointment-1");

    expect(mockPut).toHaveBeenCalledWith(
      `${API_BASE_URL}/appointments/appointment-1/cancel`,
      {},
      { headers: { Authorization: "Bearer test-token" } },
    );
  });
});
