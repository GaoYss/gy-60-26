from flask import Blueprint, jsonify

from ..data import REMINDERS, generate_reminders, send_reminder

reminders_bp = Blueprint("reminders", __name__)


@reminders_bp.get("")
def list_reminders():
    return jsonify(REMINDERS)


@reminders_bp.post("/generate")
def generate():
    generated = generate_reminders()
    return jsonify({"generated": len(generated), "reminders": generated}), 201


@reminders_bp.post("/<reminder_id>/send")
def send(reminder_id):
    reminder = send_reminder(reminder_id)
    if reminder is None:
        return jsonify({"message": "提醒不存在"}), 404
    return jsonify(reminder)
