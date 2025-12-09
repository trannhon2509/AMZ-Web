import React, { useEffect, useState } from 'react'
import { FloatButton } from 'antd'
import '../../assets/css/FloatButton.css'
import ZaloIcon from '../../assets/ic-zalo.svg'
import FacebookIcon from '../../assets/ic-facebook.svg'
import PhoneIcon from '../../assets/ic-phone.svg'
import { PHONE_NUMBER } from '../../constants/phoneNumber'
import { formatVNPhoneNumber } from '../../utils/format.utils'
import { UI, SOCIAL_COLORS } from '../../constants'

const createButtonStyle = (colors) => ({
  width: UI.FLOAT_BUTTON.WIDTH,
  height: UI.FLOAT_BUTTON.HEIGHT,
  fontSize: UI.FLOAT_BUTTON.FONT_SIZE,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.3s ease',
  animation: 'pulse 2s infinite',
  backgroundColor: colors.bg,
  borderColor: colors.bg,
  boxShadow: `0 4px 15px ${colors.shadow}`,
});

const BUTTON_STYLES = {
  zalo: createButtonStyle(SOCIAL_COLORS.ZALO),
  facebook: createButtonStyle(SOCIAL_COLORS.FACEBOOK),
  phone: createButtonStyle(SOCIAL_COLORS.PHONE),
};

const TOOLTIP_TYPES = ['zalo', 'facebook', 'phone'];

function FloatButtonPage() {
  const [visibleTooltips, setVisibleTooltips] = useState({
    zalo: false,
    facebook: false,
    phone: false
  })

  const [hoveredButton, setHoveredButton] = useState({
    zalo: false,
    facebook: false,
    phone: false
  })

  useEffect(() => {
    const interval = setInterval(() => {
      const randomTooltip = TOOLTIP_TYPES[Math.floor(Math.random() * TOOLTIP_TYPES.length)]

      setVisibleTooltips(prev => ({ ...prev, [randomTooltip]: true }))

      setTimeout(() => {
        setVisibleTooltips(prev => ({ ...prev, [randomTooltip]: false }))
      }, UI.TOOLTIP.HIDE_DELAY)
    }, UI.TOOLTIP.SHOW_INTERVAL)

    return () => clearInterval(interval)
  }, [])

  const handleHover = (type, isHovered) => {
    setHoveredButton(prev => ({ ...prev, [type]: isHovered }))
  }

  const handleTooltipChange = (type, open) => {
    if (!open) setVisibleTooltips(prev => ({ ...prev, [type]: false }))
  }

  return (
    <>
      <FloatButton.Group shape="circle" style={{ right: 24, bottom: 24 }}>
        <FloatButton
          description={
            <span style={{ fontWeight: 'bold', color: SOCIAL_COLORS.ZALO.bg, fontSize: 14 }}>
              {hoveredButton.zalo ? 'Liên hệ ngay' : <img src={ZaloIcon} alt="Zalo" style={{ width: UI.FLOAT_BUTTON.ICON_SIZE, height: UI.FLOAT_BUTTON.ICON_SIZE }} />}
            </span>
          }
          style={BUTTON_STYLES.zalo}
          tooltip={{
            title: `Liên hệ ngay ${formatVNPhoneNumber(PHONE_NUMBER.GENERAL)}`,
            placement: 'left',
            open: visibleTooltips.zalo,
            color: 'transparent',
            classNames: 'custom-tooltip',
            onOpenChange: (open) => handleTooltipChange('zalo', open)
          }}
          onClick={() => window.open(`https://zalo.me/${PHONE_NUMBER.GENERAL}`, '_blank')}
          onMouseEnter={() => handleHover('zalo', true)}
          onMouseLeave={() => handleHover('zalo', false)}
        />
        <FloatButton
          description={
            <span style={{ fontWeight: 'bold', color: SOCIAL_COLORS.FACEBOOK.bg, fontSize: 14 }}>
              {hoveredButton.facebook ? 'Liên hệ ngay' : <img src={FacebookIcon} alt="Facebook" style={{ width: UI.FLOAT_BUTTON.ICON_SIZE, height: UI.FLOAT_BUTTON.ICON_SIZE }} />}
            </span>
          }
          style={BUTTON_STYLES.facebook}
          tooltip={{
            title: 'Liên hệ ngay AMZ TECH',
            placement: 'left',
            open: visibleTooltips.facebook,
            color: 'transparent',
            classNames: 'custom-tooltip',
            onOpenChange: (open) => handleTooltipChange('facebook', open)
          }}
          onClick={() => window.open('https://www.facebook.com/amztechdn', '_blank')}
          onMouseEnter={() => handleHover('facebook', true)}
          onMouseLeave={() => handleHover('facebook', false)}
        />
        <FloatButton
          description={
            <span style={{ fontWeight: 'bold', color: SOCIAL_COLORS.PHONE.bg, fontSize: 14 }}>
              {hoveredButton.phone ? 'Gọi ngay' : <img src={PhoneIcon} alt="Phone" style={{ width: UI.FLOAT_BUTTON.ICON_SIZE, height: UI.FLOAT_BUTTON.ICON_SIZE }} />}
            </span>
          }
          style={BUTTON_STYLES.phone}
          tooltip={{
            title: `Gọi ngay ${formatVNPhoneNumber(PHONE_NUMBER.GENERAL)}`,
            placement: 'left',
            open: visibleTooltips.phone,
            color: 'transparent',
            classNames: 'custom-tooltip',
            onOpenChange: (open) => handleTooltipChange('phone', open)
          }}
          onClick={() => window.open(`tel:${PHONE_NUMBER.GENERAL}`)}
          onMouseEnter={() => handleHover('phone', true)}
          onMouseLeave={() => handleHover('phone', false)}
        />
      </FloatButton.Group>
    </>
  )
}

export default FloatButtonPage