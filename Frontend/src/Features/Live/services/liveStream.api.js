import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';

export const liveStreamApi = {
  async getActive() {
    const res = await apiClient.get(ENDPOINTS.LIVE_STREAMS.ACTIVE);
    const data = res?.data?.data || res?.data || {};
    const streams = Array.isArray(data.streams) ? data.streams : [];
    const activeStream =
      data.activeStream ||
      streams.find((s) => s.status === 'live') ||
      streams.find((s) => s.status === 'reconnecting') ||
      null;
    const upcomingStreams = Array.isArray(data.upcomingStreams)
      ? data.upcomingStreams
      : streams.filter((s) => s.status === 'scheduled');

    return { streams, activeStream, upcomingStreams };
  },

  async getStatus(id) {
    const res = await apiClient.get(ENDPOINTS.LIVE_STREAMS.STATUS(id));
    return res?.data?.data?.status || res?.data?.status || null;
  },

  async getPlayback(id) {
    const res = await apiClient.get(ENDPOINTS.LIVE_STREAMS.PLAYBACK(id));
    return res?.data?.data?.stream || res?.data?.stream || null;
  },
};

export default liveStreamApi;
