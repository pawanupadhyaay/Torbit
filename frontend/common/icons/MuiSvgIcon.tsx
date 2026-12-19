import React from 'react';

// Draws a Material icon the same way @mui/icons-material does (same markup, class names and
// styles; see .MuiSvgIcon-root in app/globals.css) without MUI's styling engine (audit P3-05).
// Supports what the site uses: className, style, other <svg> props, `fontSize`
// ('small' | 'medium' | 'large' | 'inherit') and `sx` with fontSize / color.

type IconSx = { fontSize?: number | string; color?: string };
export type MaterialIconProps = Omit<React.SVGProps<SVGSVGElement>, 'fontSize'> & {
  fontSize?: 'small' | 'medium' | 'large' | 'inherit';
  sx?: IconSx;
};

const SIZE_CLASS: Record<string, string> = {
  small: 'MuiSvgIcon-fontSizeSmall',
  medium: 'MuiSvgIcon-fontSizeMedium',
  large: 'MuiSvgIcon-fontSizeLarge',
  inherit: 'MuiSvgIcon-fontSizeInherit',
};

export function createIcon(markup: string) {
  function MaterialIcon({ className, fontSize = 'medium', sx, style, ...rest }: MaterialIconProps) {
    const sxStyle: React.CSSProperties = {};
    if (sx?.fontSize !== undefined) sxStyle.fontSize = typeof sx.fontSize === 'number' ? `${sx.fontSize}px` : sx.fontSize;
    if (sx?.color !== undefined) sxStyle.color = sx.color;
    const classes = ['MuiSvgIcon-root', SIZE_CLASS[fontSize] || SIZE_CLASS.medium, className].filter(Boolean).join(' ');
    return (
      <svg
        className={classes}
        focusable="false"
        aria-hidden="true"
        viewBox="0 0 24 24"
        style={{ ...sxStyle, ...style }}
        {...rest}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    );
  }
  return MaterialIcon;
}
