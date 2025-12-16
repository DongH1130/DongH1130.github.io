from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os
import discord
from datetime import datetime

app = Flask(__name__)
CORS(app)

# 데이터베이스 초기화
def init_db():
    if not os.path.exists('messages.db'):
        conn = sqlite3.connect('messages.db')
        c = conn.cursor()
        c.execute('''
            CREATE TABLE messages
            (id INTEGER PRIMARY KEY AUTOINCREMENT,
             name TEXT NOT NULL,
             email TEXT NOT NULL,
             message TEXT NOT NULL,
             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)
        ''')
        conn.commit()
        conn.close()

# Discord 웹훅 설정
DISCORD_WEBHOOK_URL = 'YOUR_DISCORD_WEBHOOK_URL'

@app.route('/contact', methods=['POST'])
def contact():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    message = data.get('message')

    if not all([name, email, message]):
        return jsonify({'error': '모든 필드를 입력해주세요.'}), 400

    try:
        # 데이터베이스에 저장
        conn = sqlite3.connect('messages.db')
        c = conn.cursor()
        c.execute('INSERT INTO messages (name, email, message) VALUES (?, ?, ?)',
                  (name, email, message))
        conn.commit()
        conn.close()

        # Discord로 알림 전송
        webhook = discord.Webhook.from_url(DISCORD_WEBHOOK_URL, adapter=discord.RequestsWebhookAdapter())
        webhook.send(f'새로운 연락처 메시지\n이름: {name}\n이메일: {email}\n메시지: {message}')

        return jsonify({'message': '메시지가 성공적으로 전송되었습니다.'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    init_db()
    app.run(host='0.0.0.0', port=5000)