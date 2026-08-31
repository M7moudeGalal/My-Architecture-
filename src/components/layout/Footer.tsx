import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Boxes, Heart, Mail, Linkedin, ExternalLink, BookOpen } from 'lucide-react';

export function Footer() {
  const myEmail = 'modegalalmn1234@gmail.com';
  const myLinkedIn = 'https://www.linkedin.com/in/mahmoud-galal-bb6983321?utm_source=share_via&utm_content=profile&utm_medium=member_android';

  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="border-t border-border px-4 py-8 sm:px-6 bg-surface-elevated/50"
    >
      <div className="mx-auto flex max-w-[1600px] flex-col items-center justify-between gap-4 text-xs text-content-muted sm:flex-row">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent-500/10 text-accent-500">
            <Boxes size={14} />
          </div>
          <span className="font-semibold text-content-primary">My Architecture & Geno AI</span>
          <span>—</span>
          <span>Designed & Built with <Heart size={12} className="inline text-rose-500 fill-rose-500 mx-0.5" /> by <strong className="text-content-primary">Mahmoud Galal</strong></span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/tutorial"
            className="flex items-center gap-1 text-content-secondary hover:text-accent-500 font-semibold transition-colors"
          >
            <BookOpen size={13} className="text-accent-500" />
            <span>Tutorial & Guide</span>
          </Link>

          <a
            href={`mailto:${myEmail}`}
            className="flex items-center gap-1 text-content-secondary hover:text-accent-500 transition-colors"
          >
            <Mail size={13} />
            <span>{myEmail}</span>
          </a>

          <a
            href={myLinkedIn}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-[#0077b5] hover:underline font-semibold transition-colors"
          >
            <Linkedin size={13} />
            <span>Mahmoud Galal LinkedIn</span>
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </motion.footer>
  );
}
