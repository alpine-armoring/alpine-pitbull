/* eslint-disable @typescript-eslint/ban-ts-comment */
import React, { useRef, useEffect, useState } from 'react';
import styles from './Form.module.scss';
import ChevronIcon from 'components/icons/Chevron';

const Dropdown = ({
  label,
  options,
  selectedOption,
  setSelectedOption,
  isActive,
  setIsActive,
}) => {
  const dropdownRef = useRef(null);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [submenuStyle, setSubmenuStyle] = useState({});

  useEffect(() => {
    if (!isActive) return;
    function handleClickOutside(event) {
      // @ts-ignore
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsActive(false);
      }
    }
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isActive, setIsActive]);

  useEffect(() => {
    if (!isActive) setOpenSubmenu(null);
  }, [isActive]);

  const openSubmenuAt = (event, index) => {
    const rowRect = event.currentTarget.getBoundingClientRect();
    // The row itself stretches to the full width of the select, so anchor
    // to the arrow icon instead — that's the visual end of the label.
    const arrow = event.currentTarget.querySelector(
      `.${styles.form_select_option_arrow}`
    );
    const anchorRight = arrow
      ? arrow.getBoundingClientRect().right
      : rowRect.right;

    const GUTTER = 8;
    // Keep in sync with .form_select_submenu min-width in Form.module.scss.
    const MIN_SUBMENU_WIDTH = 180;
    // On narrow viewports there's no room to the right of the label, so pin the
    // submenu to the viewport's right edge instead of letting it clip offscreen.
    const fitsToTheRight =
      anchorRight + GUTTER + MIN_SUBMENU_WIDTH <= window.innerWidth - GUTTER;

    setSubmenuStyle(
      fitsToTheRight
        ? { top: rowRect.top, left: anchorRight + GUTTER }
        : { top: rowRect.top, right: GUTTER }
    );
    setOpenSubmenu(index);
  };

  return (
    <div
      ref={dropdownRef}
      className={`${styles.form_select} ${styles.form_input} ${
        isActive ? styles.form_select_active : ''
      }`}
      onClick={() => setIsActive(!isActive)}
    >
      <button className={`${styles.form_select_selected}`}>
        <span>
          {selectedOption || (
            <span className={`${styles.form_select_placeholder}`}>{label}</span>
          )}
        </span>
        <ChevronIcon />
      </button>
      <div
        data-lenis-prevent
        className={`${styles.form_select_list} ${
          isActive ? styles.form_select_list_active : ''
        }`}
      >
        {options.map((rawOption, index) => {
          const option =
            typeof rawOption === 'object' && rawOption !== null
              ? rawOption
              : { label: rawOption };
          const { label: optionLabel, subOptions } = option;

          if (subOptions) {
            return (
              <div
                key={index}
                className={`${styles.form_select_option} ${
                  styles.form_select_option_parent
                } ${
                  openSubmenu === index
                    ? styles.form_select_option_parent_active
                    : ''
                }`}
                onMouseEnter={(e) => openSubmenuAt(e, index)}
                onMouseLeave={() => setOpenSubmenu(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (openSubmenu === index) {
                    setOpenSubmenu(null);
                  } else {
                    openSubmenuAt(e, index);
                  }
                }}
              >
                <span>{optionLabel}</span>
                <ChevronIcon className={`${styles.form_select_option_arrow}`} />
                {openSubmenu === index && (
                  <div
                    className={`${styles.form_select_submenu}`}
                    style={submenuStyle}
                  >
                    {subOptions.map((subOption, subIndex) => (
                      <button
                        key={subIndex}
                        className={`${styles.form_select_option}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedOption(`${optionLabel} - ${subOption}`);
                          setIsActive(false);
                          setOpenSubmenu(null);
                        }}
                      >
                        {subOption}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <button
              key={index}
              className={`${styles.form_select_option}`}
              onClick={() => {
                setSelectedOption(optionLabel);
                setIsActive(false);
              }}
            >
              {optionLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Dropdown;
