import { Dog, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-bark text-cream py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                <Dog className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="font-display font-bold text-xl">PawSquare</span>
            </Link>
            <p className="text-cream/70 text-sm">Building stronger communities for pet parents, one paw at a time.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Community</h4>
            <ul className="space-y-2 text-sm text-cream/70">
              <li><Link to="/community" className="hover:text-cream transition-colors">Find Playmates</Link></li>
              <li><Link to="/events" className="hover:text-cream transition-colors">Local Events</Link></li>
              <li><Link to="/services" className="hover:text-cream transition-colors">Pet Services</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Resources</h4>
            <ul className="space-y-2 text-sm text-cream/70">
              <li><Link to="/adoption" className="hover:text-cream transition-colors">Adoption Centers</Link></li>
              <li><Link to="/help" className="hover:text-cream transition-colors">Help & Support</Link></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-cream/10 flex items-center justify-between text-sm text-cream/50">
          <p>© 2026 PawSquare. All rights reserved.</p>
          <p className="flex items-center gap-1">Made with <Heart className="w-4 h-4 text-primary" /> for pet lovers</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
