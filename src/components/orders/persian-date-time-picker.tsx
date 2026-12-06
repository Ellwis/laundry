'use client';

import { useState } from 'react';
import DatePicker from 'react-multi-date-picker';
import TimePicker from 'react-multi-date-picker/plugins/time_picker';
import DateObject from 'react-date-object';
import persian from 'react-date-object/calendars/persian';
import persianFa from 'react-date-object/locales/persian_fa';
import { toIsoDateTime } from '@/lib/persian-date-time';

const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

type PersianDateTimePickerProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PersianDateTimePicker({ value, onChange }: PersianDateTimePickerProps) {
  const selectedDate = value ? new DateObject({
    date: new Date(value),
    calendar: persian,
    locale: persianFa,
  }) : null;

  const [minDate] = useState(() => new DateObject({
    date: new Date(Date.now() + 60 * 60 * 1000),
    calendar: persian,
    locale: persianFa,
  }));

  return (
    <DatePicker
      value={selectedDate}
      onChange={(date) => onChange(toIsoDateTime(date))}
      calendar={persian}
      locale={persianFa}
      digits={persianDigits}
      format="YYYY/MM/DD HH:mm"
      minDate={minDate}
      plugins={[<TimePicker key="time-picker" position="bottom" hideSeconds />]}
      calendarPosition="bottom-right"
      inputClass="persian-date-time-input"
      containerClassName="persian-date-time-picker"
      placeholder="انتخاب تاریخ و ساعت (شمسی)"
      required
      editable={false}
      formatMonth={(month) => month}
    />
  );
}
