import { useState } from 'react';
import { SiGmail } from 'react-icons/si';
import { FaFacebook, FaInstagram } from 'react-icons/fa';
import Reveal from '../components/Reveal';
import Button from '../components/Button';
import api, { getApiError } from '../lib/api';
import { isValidEmail } from '../lib/validators';

/* ==== CONTACT US ==== */

const css = `
  .ct { padding-block: var(--space-lg) var(--space-xl); }
  .ct-title { text-align: center; color: var(--color-navy); font-size: clamp(2.6rem, 8vw, 6.5rem); }
  .ct-intro {
    max-width: 900px; margin: var(--space-md) auto var(--space-lg); text-align: center;
    font-style: italic; font-size: clamp(1.1rem, 2.4vw, 2.1rem); text-wrap: balance;
  }
  .ct-grid {
    display: grid; grid-template-columns: 9fr 10fr; align-items: start;
    gap: clamp(24px, 7vw, 100px); max-width: 1120px; margin-inline: auto;
  }
  .ct-tiles { display: flex; flex-direction: column; gap: 28px; }
  .ct-tile {
    display: flex; align-items: center; gap: var(--space-md); min-height: 80px; padding: var(--space-sm) 36px;
    border: 1px solid rgba(6, 6, 92, 0.5); border-radius: var(--radius-md); box-shadow: var(--shadow-sm);
    background: var(--color-white); color: var(--color-text); font-weight: 600;
    font-size: clamp(1rem, 1.7vw, 1.45rem); overflow-wrap: anywhere;
    transition: transform var(--transition), box-shadow var(--transition),
      background var(--transition), color var(--transition);
  }
  .ct-tile svg { flex-shrink: 0; color: var(--color-navy); }
  .ct-tile:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); background: var(--color-navy); color: var(--color-white); }
  .ct-tile:hover svg { color: var(--color-white); }

  .ct-form {
    display: flex; flex-direction: column; gap: 10px; background: var(--color-white);
    border-radius: 24px; box-shadow: var(--shadow-md); padding: var(--space-md) clamp(20px, 3.4vw, 48px) var(--space-lg);
  }
  .ct-form h2 { text-align: center; font-size: clamp(1.6rem, 2.8vw, 2.4rem); }
  .ct-form label { display: flex; flex-direction: column; gap: 4px; }
  .ct-form input, .ct-form textarea {
    width: 100%; font: inherit; font-size: 1rem; background: #d9d9d9; border: none;
    border-radius: 14px; padding: 12px 16px;
  }
  .ct-form textarea { min-height: 175px; resize: vertical; }
  .ct-form input:focus, .ct-form textarea:focus { outline: 2px solid var(--color-blue); }
  .ct-send { display: flex; justify-content: center; margin-top: var(--space-md); }
  .ct-done { text-align: center; color: var(--color-navy); font-weight: 600; }

  @media (max-width: 850px) {
    .ct-grid { grid-template-columns: 1fr; }
  }
  @media (max-width: 480px) {
    .ct-tile { padding-inline: var(--space-sm); gap: var(--space-sm); }
  }
`;

// Replace "#" with the real page links
const socials = [
  { label: 'fluidly@gmail.com', href: 'mailto:fluidly@gmail.com', Icon: SiGmail },
  { label: 'Fluidly: Connecting Lives', href: '#', Icon: FaFacebook },
  { label: 'Fluidly: Connecting Lives', href: '#', Icon: FaInstagram },
];

const emptyForm = { name: '', email: '', subject: '', message: '' };

function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
    setSent(false);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSent(false);
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.message.trim().length < 10) {
      setError('Message must be at least 10 characters long.');
      return;
    }
    setSending(true);
    try {
      await api.post('/contact', form);
      setForm(emptyForm);
      setSent(true);
    } catch (err) {
      setError(getApiError(err, 'Could not send your message. Please try again.'));
    } finally {
      setSending(false);
    }
  }

  const field = (name, label, type = 'text') => (
    <label>
      {label}
      <input name={name} type={type} value={form[name]} onChange={handleChange} required />
    </label>
  );

  return (
    <div className="ct">
      <style href="fluidly-contact" precedence="default">{css}</style>

      <div className="container">
        <Reveal>
          <h1 className="ct-title">Connect with us!</h1>
          <p className="ct-intro">
            Help us grow and improve by connecting with us. Reach us through our official social
            platforms and send us a message!
          </p>
        </Reveal>

        <div className="ct-grid">
          <Reveal delay={100}>
            <div className="ct-tiles">
              {socials.map(({ label, href, Icon }, i) => (
                <a className="ct-tile" href={href} key={i}>
                  <Icon size={40} />
                  {label}
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={200}>
            <form className="ct-form" onSubmit={handleSubmit}>
              <h2>Send us a message!</h2>
              {field('name', 'Name')}
              {field('email', 'Email Address', 'email')}
              {field('subject', 'Subject')}
              <label>
                Message
                <textarea name="message" value={form.message} onChange={handleChange} required />
              </label>
              <div className="ct-send">
                <Button type="submit">{sending ? 'Sending...' : 'Send Message'}</Button>
              </div>
              {error && <p style={{ textAlign: 'center', color: 'var(--color-primary)', fontWeight: 600 }} role="alert">{error}</p>}
              {sent && <p className="ct-done" role="status">Thank you! Your message has been received.</p>}
            </form>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

export default Contact;