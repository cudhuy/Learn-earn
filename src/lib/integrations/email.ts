// Email Integration using Resend
export class EmailAPI {
  private apiKey: string;
  private baseURL = 'https://api.resend.com';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async sendEmail(to: string, subject: string, html: string, from: string = 'LearnEarn Hub <noreply@learnearn.com>') {
    try {
      const response = await fetch(`${this.baseURL}/emails`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [to],
          subject,
          html
        })
      });

      if (!response.ok) {
        throw new Error(`Email API error: ${response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        id: data.id
      };
    } catch (error) {
      console.error('Email API error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Email send failed'
      };
    }
  }

  async sendWelcomeEmail(userEmail: string, userName: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #8B5CF6 0%, #3B82F6 100%); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to LearnEarn Hub!</h1>
        </div>
        <div style="padding: 40px 20px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-bottom: 20px;">Hi ${userName},</h2>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">
            Welcome to LearnEarn Hub! We're excited to have you join our community of learners and creators.
          </p>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 30px;">
            Get started by exploring our courses, creating your first course, or earning your first blockchain certificate.
          </p>
          <div style="text-align: center;">
            <a href="${window.location.origin}/dashboard" 
               style="background: #8B5CF6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Go to Dashboard
            </a>
          </div>
        </div>
        <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 14px;">
          <p>Happy learning!</p>
          <p>The LearnEarn Hub Team</p>
        </div>
      </div>
    `;

    return this.sendEmail(userEmail, 'Welcome to LearnEarn Hub!', html);
  }

  async sendCourseEnrollmentEmail(userEmail: string, userName: string, courseTitle: string, courseId: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #10B981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Course Enrollment Confirmed!</h1>
        </div>
        <div style="padding: 40px 20px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-bottom: 20px;">Hi ${userName},</h2>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">
            You've successfully enrolled in <strong>${courseTitle}</strong>!
          </p>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 30px;">
            Start learning now and earn your blockchain certificate upon completion.
          </p>
          <div style="text-align: center;">
            <a href="${window.location.origin}/course/${courseId}" 
               style="background: #10B981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              Start Learning
            </a>
          </div>
        </div>
      </div>
    `;

    return this.sendEmail(userEmail, `Enrolled in ${courseTitle}`, html);
  }

  async sendCertificateEmail(userEmail: string, userName: string, courseTitle: string, certificateId: string) {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #F59E0B 0%, #D97706 100%); padding: 40px 20px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Certificate Earned!</h1>
        </div>
        <div style="padding: 40px 20px; background: #f9fafb;">
          <h2 style="color: #1f2937; margin-bottom: 20px;">Congratulations ${userName}!</h2>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 20px;">
            You've successfully completed <strong>${courseTitle}</strong> and earned your blockchain certificate!
          </p>
          <p style="color: #4b5563; line-height: 1.6; margin-bottom: 30px;">
            Your certificate is permanently stored on the Algorand blockchain and can be verified by anyone.
          </p>
          <div style="text-align: center;">
            <a href="${window.location.origin}/certificates/verify/${certificateId}" 
               style="background: #F59E0B; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
              View Certificate
            </a>
          </div>
        </div>
      </div>
    `;

    return this.sendEmail(userEmail, `Certificate for ${courseTitle}`, html);
  }
}

export const emailAPI = new EmailAPI(import.meta.env.VITE_RESEND_API_KEY || 'demo-key');