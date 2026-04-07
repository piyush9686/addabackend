import nodemailer from "nodemailer";

const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "pintuagrawal9876@gmail.com",
      pass: "oxfaqttjknnvksot", // NOT normal password
    },
  });

  await transporter.sendMail({
    from: "pintuagrawal9876@gmail.com",
    to,
    subject,
    text,
  });
  await transporter.verify((err, success) => {
  if (err) console.log(err);
  else console.log("Email server ready ✅");
});
};


export default sendEmail;