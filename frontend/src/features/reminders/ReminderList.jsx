import { Bell, CheckCircle, Clock, Send, Zap } from "lucide-react";
import { useState } from "react";

import { generateReminders, getReminders, sendReminder } from "../../api/client";
import { SectionHeader } from "../../components/SectionHeader";

export function ReminderList() {
  const [reminders, setReminders] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  async function handleGenerate() {
    setLoading(true);
    setMessage("");
    try {
      const result = await generateReminders();
      setReminders(await getReminders());
      setGenerated(true);
      setMessage(result.generated > 0 ? `已生成 ${result.generated} 条提醒` : "没有需要提醒的预约");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSend(reminderId) {
    try {
      const updated = await sendReminder(reminderId);
      setReminders((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function handleRefresh() {
    try {
      const data = await getReminders();
      setReminders(data);
    } catch (error) {
      setMessage(error.message);
    }
  }

  const pending = reminders.filter((r) => r.status === "待发送");
  const sent = reminders.filter((r) => r.status === "已发送");

  return (
    <section className="section reminder-section" id="reminders">
      <SectionHeader
        eyebrow="拍摄提醒"
        title="预约前一天自动生成提醒"
        description="点击生成提醒后，可逐条发送给客户。列表展示每条提醒的发送状态。"
      />

      <div className="reminder-actions">
        <button className="button button-primary" disabled={loading} onClick={handleGenerate} type="button">
          <Zap size={18} />
          {loading ? "生成中" : "生成提醒"}
        </button>
        <button className="button button-ghost" onClick={handleRefresh} type="button">
          刷新列表
        </button>
      </div>

      {message && <div className="notice">{message}</div>}

      {!generated && reminders.length === 0 && (
        <div className="empty-state">点击「生成提醒」扫描明天即将拍摄的预约。</div>
      )}

      {reminders.length > 0 && (
        <div className="reminder-summary">
          <span className="reminder-stat">
            <Clock size={16} />
            待发送 {pending.length}
          </span>
          <span className="reminder-stat">
            <CheckCircle size={16} />
            已发送 {sent.length}
          </span>
        </div>
      )}

      {reminders.length > 0 && (
        <div className="reminder-list">
          {reminders.map((reminder) => (
            <div className={`reminder-card ${reminder.status === "已发送" ? "sent" : "pending"}`} key={reminder.id}>
              <div className="reminder-header">
                <div className="reminder-client">
                  <Bell size={16} />
                  <strong>{reminder.clientName}</strong>
                  <span className="reminder-phone">{reminder.phone}</span>
                </div>
                <span className={`reminder-badge ${reminder.status === "已发送" ? "badge-sent" : "badge-pending"}`}>
                  {reminder.status === "已发送" ? (
                    <>
                      <CheckCircle size={14} />
                      已发送
                    </>
                  ) : (
                    <>
                      <Clock size={14} />
                      待发送
                    </>
                  )}
                </span>
              </div>
              <div className="reminder-meta">
                <span>{reminder.packageName}</span>
                <span>{reminder.photographerName}</span>
                <span>{reminder.date} {reminder.time}</span>
              </div>
              <div className="reminder-content">{reminder.content}</div>
              <div className="reminder-footer">
                <small>生成于 {reminder.generatedAt}</small>
                {reminder.sentAt && <small>发送于 {reminder.sentAt}</small>}
                {reminder.status === "待发送" && (
                  <button className="button button-primary button-sm" onClick={() => handleSend(reminder.id)} type="button">
                    <Send size={14} />
                    发送提醒
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
