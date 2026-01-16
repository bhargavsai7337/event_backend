import axios, { AxiosInstance } from 'axios';

interface SeatsIOConfig {
  region: string;
  username: string;
  password: string;
  eventId?: string;
}

export class SeatsIOService {
  private client: AxiosInstance;

  constructor(config: SeatsIOConfig) {
    const baseURL = `https://api-${config.region}.seatsio.net`;
    this.client = axios.create({
      baseURL,
      auth: {
        username: config.username,
        password: config.password
      },
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Get seats by section from a chart
  public async getSeatsBySection(chartKey: string): Promise<any> {
    try {
      const response = await this.client.get(`/reports/charts/${chartKey}/bySection`);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to fetch seats from Seats.io: ${error.message}`);
    }
  }

  // Create hold token
  public async createHoldToken(expiresInMinutes: number = 15): Promise<string> {
    try {
      const response = await this.client.post('/hold-tokens', {
        expiresInMinutes
      });
      return response.data.holdToken;
    } catch (error: any) {
      throw new Error(`Failed to create hold token: ${error.message}`);
    }
  }

  // Expire hold token
  public async expireHoldToken(holdToken: string): Promise<void> {
    try {
      await this.client.post(`/hold-tokens/${holdToken}`, {
        expiresInMinutes: 0
      });
    } catch (error: any) {
      throw new Error(`Failed to expire hold token: ${error.message}`);
    }
  }

  // Book seats for an event
  public async bookSeats(eventId: string, objects: string[], holdToken?: string): Promise<any> {
    try {
      const payload: any = { objects };
      if (holdToken) {
        payload.holdToken = holdToken;
      }

      const response = await this.client.post(`/events/${eventId}/actions/book?expand=objects`, payload);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to book seats: ${error.message}`);
    }
  }

  // Release seats from hold token
  public async releaseSeats(eventId: string, objects: string[]): Promise<void> {
    try {
      await this.client.post(`/events/${eventId}/actions/release`, {
        objects
      });
    } catch (error: any) {
      throw new Error(`Failed to release seats: ${error.message}`);
    }
  }

  // Get event info
  public async getEventInfo(eventId: string): Promise<any> {
    try {
      const response = await this.client.get(`/events/${eventId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(`Failed to get event info: ${error.message}`);
    }
  }
}

export default SeatsIOService;