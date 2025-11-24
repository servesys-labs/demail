/**
 * In-Memory Inbox Implementation
 * 
 * Simple inbox for storing and filtering AINEP messages
 * For production, replace with database-backed implementation
 */

class InMemoryInbox {
  constructor(did) {
    this.did = did;
    this.messages = [];
  }

  /**
   * Add a message to the inbox
   * @param {object} envelope - AINEP envelope
   */
  addMessage(envelope) {
    const message = {
      ...envelope,
      received_at: Date.now(),
      read: false,
      archived: false,
    };
    this.messages.push(message);
    return message;
  }

  /**
   * Get messages with optional filters
   * @param {object} filters - Filter options
   * @returns {Array} Filtered messages
   */
  getMessages(filters = {}) {
    let filtered = [...this.messages];

    if (filters.unread !== undefined) {
      filtered = filtered.filter((msg) => msg.read === !filters.unread);
    }

    if (filters.archived !== undefined) {
      filtered = filtered.filter((msg) => msg.archived === filters.archived);
    }

    if (filters.msg_type) {
      filtered = filtered.filter((msg) => msg.msg_type === filters.msg_type);
    }

    if (filters.payload_type) {
      filtered = filtered.filter(
        (msg) => msg.payload?.["@type"] === filters.payload_type
      );
    }

    if (filters.trace_id) {
      filtered = filtered.filter((msg) => msg.trace_id === filters.trace_id);
    }

    if (filters.from_did) {
      filtered = filtered.filter((msg) => msg.from_did === filters.from_did);
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => b.timestamp - a.timestamp);

    return filtered;
  }

  /**
   * Mark message as read
   * @param {string} messageId - Message ID
   */
  markAsRead(messageId) {
    const message = this.messages.find((msg) => msg.id === messageId);
    if (message) {
      message.read = true;
      return true;
    }
    return false;
  }

  /**
   * Archive a message
   * @param {string} messageId - Message ID
   */
  archive(messageId) {
    const message = this.messages.find((msg) => msg.id === messageId);
    if (message) {
      message.archived = true;
      return true;
    }
    return false;
  }

  /**
   * Delete a message
   * @param {string} messageId - Message ID
   */
  delete(messageId) {
    const index = this.messages.findIndex((msg) => msg.id === messageId);
    if (index !== -1) {
      this.messages.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Get unread count
   * @returns {number}
   */
  getUnreadCount() {
    return this.messages.filter((msg) => !msg.read && !msg.archived).length;
  }

  /**
   * Get thread messages (by trace_id)
   * @param {string} traceId - Thread ID
   * @returns {Array} Messages in thread
   */
  getThread(traceId) {
    return this.getMessages({ trace_id: traceId });
  }

  /**
   * Clear all messages
   */
  clear() {
    this.messages = [];
  }

  /**
   * Get inbox stats
   * @returns {object} Statistics
   */
  getStats() {
    return {
      total: this.messages.length,
      unread: this.getUnreadCount(),
      archived: this.messages.filter((msg) => msg.archived).length,
      by_type: this.messages.reduce((acc, msg) => {
        acc[msg.msg_type] = (acc[msg.msg_type] || 0) + 1;
        return acc;
      }, {}),
    };
  }
}

module.exports = InMemoryInbox;

