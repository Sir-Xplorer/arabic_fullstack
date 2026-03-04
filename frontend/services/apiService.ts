
import { VocabEntry, NewVocabEntry, ExtractedVocab } from "../types";

// Replace with your actual Express server URL
const API_BASE_URL = (window as any).VITE_API_URL || 'http://localhost:5000/api';

export const apiService = {
  async fetchEntries(): Promise<VocabEntry[]> {
    const response = await fetch(`${API_BASE_URL}/vocab`);
    if (!response.ok) throw new Error('Failed to fetch entries');
    return response.json();
  },

  async createEntry(entry: NewVocabEntry): Promise<VocabEntry> {
    const response = await fetch(`${API_BASE_URL}/vocab`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    if (!response.ok) throw new Error('Failed to create entry');
    return response.json();
  },

  async updateEntry(id: string, entry: Partial<VocabEntry>): Promise<VocabEntry> {
    const response = await fetch(`${API_BASE_URL}/vocab/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    });
    if (!response.ok) throw new Error('Failed to update entry');
    return response.json();
  },

  async deleteEntry(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/vocab/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete entry');
  },

  async bulkCreateEntries(items: ExtractedVocab[]): Promise<VocabEntry[]> {
    const response = await fetch(`${API_BASE_URL}/vocab/bulk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!response.ok) throw new Error('Failed to bulk add entries');
    return response.json();
  }
};
