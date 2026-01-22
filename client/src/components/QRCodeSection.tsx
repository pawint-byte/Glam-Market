import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent } from "@/components/ui/card";
import { Smartphone, Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QRCodeSection() {
  const appUrl = typeof window !== "undefined" 
    ? window.location.origin 
    : "https://glammarket.replit.app";

  const handleDownload = () => {
    const svg = document.getElementById("glammarket-qr");
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = "glammarket-qr-code.png";
        downloadLink.href = pngFile;
        downloadLink.click();
      };
      img.src = "data:image/svg+xml;base64," + btoa(svgData);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "GlamMarket",
          text: "Check out GlamMarket - Premium Beauty Marketplace!",
          url: appUrl,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      navigator.clipboard.writeText(appUrl);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Shop On The Go
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Scan the QR code with your phone to instantly access GlamMarket from any device
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-8">
          <Card className="p-6">
            <CardContent className="flex flex-col items-center p-0">
              <div className="bg-white p-4 rounded-lg mb-4">
                <QRCodeSVG
                  id="glammarket-qr"
                  value={appUrl}
                  size={200}
                  level="H"
                  includeMargin={true}
                  fgColor="#db2777"
                  data-testid="qr-code"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  data-testid="button-download-qr"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  data-testid="button-share-qr"
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="max-w-sm text-center md:text-left">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Smartphone className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Mobile Friendly</h3>
                  <p className="text-sm text-muted-foreground">
                    GlamMarket is fully optimized for mobile shopping
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Download className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Install as App</h3>
                  <p className="text-sm text-muted-foreground">
                    Add to your home screen for quick access anytime
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Share2 className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Share with Friends</h3>
                  <p className="text-sm text-muted-foreground">
                    Download the QR code to share on social media
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FAQSection() {
  const faqs = [
    {
      question: "How do I use the QR code?",
      answer: "Simply open your phone's camera app and point it at the QR code. A link will appear that you can tap to open GlamMarket instantly. You can also download the QR code to share with friends or print for your business."
    },
    {
      question: "Can I install GlamMarket on my phone?",
      answer: "Yes! GlamMarket is a Progressive Web App (PWA). On iPhone, tap the Share button and select 'Add to Home Screen'. On Android, tap the menu button and select 'Install App' or 'Add to Home Screen'."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept all major credit and debit cards (Visa, Mastercard, American Express) as well as cryptocurrency payments including stablecoins like USDC. You can also pay with Bitcoin and Ethereum through our Crypto.com integration."
    },
    {
      question: "How do crypto payments work?",
      answer: "At checkout, select the crypto payment option. You'll connect your crypto wallet (like MetaMask or Coinbase Wallet) and pay with stablecoins (USDC) or cryptocurrencies (BTC, ETH). The payment is processed securely through Stripe and settles instantly."
    },
    {
      question: "Which cryptocurrencies can I use?",
      answer: "We support stablecoin payments (USDC) on multiple networks including Ethereum, Polygon, Solana, Arbitrum, and Base. Bitcoin (BTC) and Ethereum (ETH) are also accepted through our Crypto.com partnership."
    },
    {
      question: "Is my payment secure?",
      answer: "Absolutely! All payments are processed through Stripe, a leading payment processor trusted by millions of businesses worldwide. Your card details are encrypted and crypto transactions are verified on the blockchain. We never store your payment information on our servers."
    },
    {
      question: "What is the 12% commission?",
      answer: "GlamMarket charges a transparent 12% commission on sales. This means 88% of each sale goes directly to the seller. Sellers can reduce their commission rate by upgrading to premium subscription tiers."
    },
    {
      question: "How do I become a seller?",
      answer: "Click 'Start Selling Today' and create a seller account. You can start listing products immediately with our free tier. Upgrade anytime to unlock more product slots and lower commission rates."
    },
    {
      question: "How do affiliate products work?",
      answer: "Some products on GlamMarket are affiliate products from trusted partners like Amazon and Etsy. When you purchase these items, you'll be redirected to the partner's website to complete your purchase."
    }
  ];

  return (
    <section className="py-16">
      <div className="mx-auto max-w-3xl px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-muted-foreground">
            Everything you need to know about GlamMarket
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Card key={index} data-testid={`faq-item-${index}`}>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-lg mb-2">{faq.question}</h3>
                <p className="text-muted-foreground">{faq.answer}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
