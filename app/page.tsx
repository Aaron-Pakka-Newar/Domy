import MyceliumVisualization from "@/components/mycelium-visualization";
import Link from "next/link";

export default function Home() {
  return (
    <main className="relative">
      {/* Background visualization */}
      <MyceliumVisualization />
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-8 py-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-white text-2xl font-bold tracking-tight hover:opacity-80 transition-opacity">
            DOMY
          </Link>
          <div className="flex items-center gap-8">
            <Link href="#about" className="text-white/80 hover:text-white transition-colors text-sm uppercase tracking-wider">
              About Us
            </Link>
            <Link href="#products" className="text-white/80 hover:text-white transition-colors text-sm uppercase tracking-wider">
              Products
            </Link>
            <Link href="#contact" className="text-white/80 hover:text-white transition-colors text-sm uppercase tracking-wider">
              Contact
            </Link>
          </div>
        </div>
      </nav>

      {/* Content sections */}
      <div className="relative z-10">
        
        {/* Hero Section - Core of roots is here */}
        <section className="h-screen flex items-center justify-center">
          <div className="text-center px-8 mt-20">
            <h1 className="text-white text-6xl md:text-8xl font-extralight tracking-tight mb-6">
              Nature&apos;s <span className="font-medium">Packaging</span>
            </h1>
            <p className="text-white/70 text-xl md:text-2xl font-light max-w-2xl mx-auto mb-10">
              Sustainable mycelium-based packaging that grows from nature, returns to nature.
            </p>
            <Link 
              href="#products" 
              className="inline-block border border-white/40 text-white px-8 py-4 text-sm uppercase tracking-widest hover:bg-white/10 transition-colors"
            >
              Explore Products
            </Link>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="min-h-screen flex items-center py-32 px-8">
          <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-white text-5xl md:text-6xl font-extralight mb-8">
                Growing the <span className="font-medium">Future</span>
              </h2>
              <p className="text-white/70 text-lg leading-relaxed mb-6">
                At Domy, we harness the incredible power of mycelium—the root network of fungi—to create packaging that&apos;s completely biodegradable and sustainable.
              </p>
              <p className="text-white/70 text-lg leading-relaxed mb-6">
                Our packaging grows in just 7 days using agricultural waste, replacing harmful plastics and styrofoam with materials that enrich the soil when disposed.
              </p>
              <p className="text-white/70 text-lg leading-relaxed">
                Founded in 2024, we&apos;re pioneering a circular economy where packaging is no longer waste—it&apos;s a resource.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-lg">
                <div className="text-white text-4xl font-light mb-2">100%</div>
                <div className="text-white/60 text-sm uppercase tracking-wider">Biodegradable</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-lg">
                <div className="text-white text-4xl font-light mb-2">7</div>
                <div className="text-white/60 text-sm uppercase tracking-wider">Days to Grow</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-lg">
                <div className="text-white text-4xl font-light mb-2">0</div>
                <div className="text-white/60 text-sm uppercase tracking-wider">Plastic Used</div>
              </div>
              <div className="bg-white/5 backdrop-blur-sm border border-white/10 p-8 rounded-lg">
                <div className="text-white text-4xl font-light mb-2">45</div>
                <div className="text-white/60 text-sm uppercase tracking-wider">Days to Decompose</div>
              </div>
            </div>
          </div>
        </section>

        {/* Products Section */}
        <section id="products" className="min-h-screen py-32 px-8">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-white text-5xl md:text-6xl font-extralight mb-4 text-center">
              Our <span className="font-medium">Products</span>
            </h2>
            <p className="text-white/60 text-center text-lg mb-16 max-w-2xl mx-auto">
              Custom-molded packaging solutions for every industry
            </p>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Product 1 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="w-24 h-24 border-2 border-white/30 rounded-lg"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Protective Corners</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Custom-fit corner protection for electronics, furniture, and fragile items.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">From $0.50/unit</span>
                </div>
              </div>

              {/* Product 2 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="w-32 h-20 border-2 border-white/30 rounded-lg"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Shipping Inserts</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Molded inserts that cradle products securely during shipping.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">From $1.20/unit</span>
                </div>
              </div>

              {/* Product 3 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="w-28 h-28 border-2 border-white/30 rounded-full"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Food Containers</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Food-safe containers perfect for restaurants and meal delivery.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">From $0.80/unit</span>
                </div>
              </div>

              {/* Product 4 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="w-16 h-24 border-2 border-white/30 rounded-lg"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Cosmetic Packaging</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Elegant, sustainable packaging for beauty and skincare brands.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">From $2.00/unit</span>
                </div>
              </div>

              {/* Product 5 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="w-20 h-28 border-2 border-white/30 rounded-lg"></div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Wine Shippers</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Impact-resistant packaging for bottles and glassware.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">From $3.50/unit</span>
                </div>
              </div>

              {/* Product 6 */}
              <div className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:bg-white/10 transition-colors">
                <div className="h-48 bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center">
                  <div className="text-white/30 text-4xl font-light">?</div>
                </div>
                <div className="p-6">
                  <h3 className="text-white text-xl font-medium mb-2">Custom Solutions</h3>
                  <p className="text-white/60 text-sm mb-4">
                    Work with our team to create packaging tailored to your needs.
                  </p>
                  <span className="text-white/40 text-xs uppercase tracking-wider">Contact for quote</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="min-h-screen flex items-center py-32 px-8">
          <div className="max-w-4xl mx-auto w-full">
            <h2 className="text-white text-5xl md:text-6xl font-extralight mb-4 text-center">
              Get in <span className="font-medium">Touch</span>
            </h2>
            <p className="text-white/60 text-center text-lg mb-16">
              Ready to make the switch to sustainable packaging?
            </p>
            
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="text-white/60 text-sm uppercase tracking-wider block mb-2">Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="text-white/60 text-sm uppercase tracking-wider block mb-2">Email</label>
                  <input 
                    type="email" 
                    className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors"
                    placeholder="your@email.com"
                  />
                </div>
              </div>
              <div>
                <label className="text-white/60 text-sm uppercase tracking-wider block mb-2">Company</label>
                <input 
                  type="text" 
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors"
                  placeholder="Company name"
                />
              </div>
              <div>
                <label className="text-white/60 text-sm uppercase tracking-wider block mb-2">Message</label>
                <textarea 
                  rows={5}
                  className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-white/40 transition-colors resize-none"
                  placeholder="Tell us about your packaging needs..."
                />
              </div>
              <button 
                type="submit"
                className="w-full bg-white text-[#89A203] py-4 rounded-lg text-sm uppercase tracking-widest font-medium hover:bg-white/90 transition-colors"
              >
                Send Message
              </button>
            </form>

            <div className="mt-16 grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-white/40 text-sm uppercase tracking-wider mb-2">Email</div>
                <a href="mailto:hello@domy.com" className="text-white hover:text-white/80 transition-colors">
                  hello@domy.com
                </a>
              </div>
              <div>
                <div className="text-white/40 text-sm uppercase tracking-wider mb-2">Phone</div>
                <a href="tel:+1234567890" className="text-white hover:text-white/80 transition-colors">
                  +1 (234) 567-890
                </a>
              </div>
              <div>
                <div className="text-white/40 text-sm uppercase tracking-wider mb-2">Location</div>
                <span className="text-white">San Francisco, CA</span>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 px-8 border-t border-white/10">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-white/40 text-sm">
              © 2026 Domy. Growing sustainable futures.
            </div>
            <div className="flex items-center gap-6">
              <a href="#" className="text-white/40 hover:text-white transition-colors text-sm">Privacy</a>
              <a href="#" className="text-white/40 hover:text-white transition-colors text-sm">Terms</a>
              <a href="#" className="text-white/40 hover:text-white transition-colors text-sm">Instagram</a>
              <a href="#" className="text-white/40 hover:text-white transition-colors text-sm">LinkedIn</a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
