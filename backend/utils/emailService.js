const nodemailer = require('nodemailer');

const sendMatchAcceptedEmail = async (recipient, partner) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.warn("EMAIL_USER or EMAIL_PASS not set in .env. Skipping email notification.");
      return;
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail', 
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: Object.assign({}, {name: "SkillSwap", address: process.env.EMAIL_USER}),
      to: recipient.email,
      subject: `SkillSwap: Match Accepted with ${partner.name}!`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
          <h2 style="color: #4f46e5;">Congratulations! 🎉</h2>
          <p>Your skill swap request with <strong>${partner.name}</strong> has been officially accepted.</p>
          <p>You can now start chatting, collaborating, and exchanging skills. Here's a quick reminder of what they offer:</p>
          <ul>
            ${partner.skillsHave.map(skill => `<li>${skill}</li>`).join('')}
          </ul>
          <p>Head over to your <strong>Connections</strong> page on SkillSwap and send them a message to say hi!</p>
          <br/>
          <p>Happy Learning,</p>
          <p><strong>The SkillSwap Team</strong></p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully to ${recipient.email}`);
  } catch (error) {
    console.error(`Email delivery failed to ${recipient.email}:`, error.message);
  }
};

module.exports = {
  sendMatchAcceptedEmail
};
