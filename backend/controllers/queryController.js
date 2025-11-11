import { validationResult } from 'express-validator';
import nodemailer from 'nodemailer';
import errsole from '../logger.js';
import Query from '../model/supportSchema.js';

// Set up the Nodemailer transporter with your email credentials
const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use another email service if needed
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

export const createQuery = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { firstName, lastName, emailId, message } = req.body;

  try {
    // Save form data to the database
    const query = new Query({
      firstName,
      lastName,
      emailId,
      mark: false, // Default value for mark
      message,
    });

    await query.save();

    // Prepare the email content
    const mailOptions = {
      from: emailId,
      to: process.env.MAIL_USER,
      subject: 'New Support Form Submission',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; padding: 20px; border-radius: 8px;">
          <div style="text-align: center; margin-bottom: 20px;">
            <span style="display: inline-block; background: linear-gradient(to right, #ff5722, #ff9800); padding: 6px 14px; border-radius: 20px; color: #fff; font-weight: bold; font-size: 14px;">
              Kart-Match Support
            </span>
          </div>

          <h2 style="color: #f44336; text-align: center; margin-bottom: 20px;">📬 Support Form Submission</h2>

          <div style="background: #ffffff; padding: 20px; border-radius: 6px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);">
            <p style="font-size: 14px; color: #333;"><strong>Name:</strong> ${firstName} ${lastName}</p>
            <p style="font-size: 14px; color: #333;"><strong>Email:</strong> ${emailId}</p>
            <p style="font-size: 14px; color: #333;"><strong>Message:</strong></p>
            <p style="font-size: 14px; color: #555; line-height: 1.6;">${message}</p>
          </div>

          <footer style="text-align: center; margin-top: 30px; font-size: 12px; color: #999;">
            <p>Kart-Match &copy; ${new Date().getFullYear()} </p>
          </footer>
        </div>
      `,
    };

    // Send email using Nodemailer
    await transporter.sendMail(mailOptions);

    errsole.meta({
      route: '/api/query',
      method: 'POST',
      message: 'Support form submitted and email sent successfully',
    });

    // Respond to the client that the form was submitted and email sent
    res.status(201).json({
      message: 'Form submitted successfully and email sent',
      form,
    });
  } catch (error) {
    errsole.meta({
      route: '/api/query',
      method: 'POST',
      message: 'Error submitting support form or sending email',
      error: error.message,
    });
    // Handle any errors that occur during the process
    res.status(500).json({
      message: 'Server Error',
      error: error.message,
    });
  }
};

// GET - Admin fetch all submitted forms
export const getAllQueries = async (req, res) => {
  try {
    const query = await Query.find();
    res.status(200).json(query);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// PATCH - Admin marks a form as read (mark = true)
export const markQueryAsRead = async (req, res) => {
  const { id } = req.params;

  try {
    const query = await Query.findById(id);
    if (!query) {
      return res.status(404).json({ message: 'Form not found' });
    }

    query.mark = true;
    await query.save();

    res.status(200).json({ message: 'Form marked as read', form });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};
