import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SiFacebook, SiX, SiPinterest, SiLinkedin } from "react-icons/si";
import { Link2, Mail, Check } from "lucide-react";
import { useState } from "react";

interface SocialShareProps {
  url?: string;
  title: string;
  description?: string;
  image?: string;
  hashtags?: string[];
  compact?: boolean;
}

export function SocialShare({
  url,
  title,
  description = "",
  image = "",
  hashtags = ["GlamMarket", "Beauty"],
  compact = false,
}: SocialShareProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);
  const encodedDescription = encodeURIComponent(description);
  const encodedHashtags = hashtags.join(",");

  const shareLinks = {
    twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}&hashtags=${encodedHashtags}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    pinterest: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodeURIComponent(image)}&description=${encodedTitle}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedDescription}%0A%0A${encodedUrl}`,
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const openShare = (platform: keyof typeof shareLinks) => {
    if (platform === "email") {
      window.location.href = shareLinks[platform];
    } else {
      window.open(shareLinks[platform], "_blank", "width=600,height=400");
    }
  };

  const buttonSize = compact ? "sm" : "default";
  const iconSize = compact ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className="flex items-center gap-2 flex-wrap" data-testid="social-share-buttons">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openShare("twitter")}
            data-testid="share-twitter"
          >
            <SiX className={iconSize} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Share on X</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openShare("facebook")}
            data-testid="share-facebook"
          >
            <SiFacebook className={iconSize} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Share on Facebook</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openShare("pinterest")}
            data-testid="share-pinterest"
          >
            <SiPinterest className={iconSize} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Pin on Pinterest</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openShare("linkedin")}
            data-testid="share-linkedin"
          >
            <SiLinkedin className={iconSize} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Share on LinkedIn</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={() => openShare("email")}
            data-testid="share-email"
          >
            <Mail className={iconSize} />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Share via Email</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            onClick={copyToClipboard}
            data-testid="share-copy-link"
          >
            {copied ? (
              <Check className={`${iconSize} text-green-500`} />
            ) : (
              <Link2 className={iconSize} />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{copied ? "Copied!" : "Copy Link"}</TooltipContent>
      </Tooltip>
    </div>
  );
}
