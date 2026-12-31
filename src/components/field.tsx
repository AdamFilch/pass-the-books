import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, useWindowDimensions } from 'react-native';

import { LARGE_TEXT } from '@/components/dock';
import { Icon } from '@/components/icon';
import { Box } from '@/components/ui/box';
import { Input, InputField } from '@/components/ui/input';
import {
  Select,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectItem,
  SelectPortal,
  SelectScrollView,
  SelectTrigger,
} from '@/components/ui/select';
import { Text } from '@/components/ui/text';
import { Textarea, TextareaInput } from '@/components/ui/textarea';
import { clockTime, planningDate } from '@/lib/dates';

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  placeholder?: string;
} & (
  | { type?: 'text' | 'multiline' | 'number' | 'date' | 'time' }
  | { type: 'select'; options: readonly { value: string; label: string }[] }
);

const PRIMARY = '#1F4E3D';

const box = 'rounded-[10px] border bg-surface';
const inputText = 'text-[16px] font-normal text-ink';

const pad = (part: number) => String(part).padStart(2, '0');

export function pickedValue(type: 'date' | 'time', picked: Date) {
  return type === 'date'
    ? `${picked.getFullYear()}-${pad(picked.getMonth() + 1)}-${pad(picked.getDate())}`
    : `${pad(picked.getHours())}:${pad(picked.getMinutes())}`;
}

export function Field(props: Props) {
  const { label, value, onChange, hint, error, placeholder } = props;
  const [picking, setPicking] = useState(false);
  const { fontScale } = useWindowDimensions();
  const message = error || hint;
  const border = error ? 'border-danger' : 'border-line';

  useEffect(() => {
    if (error) AccessibilityInfo.announceForAccessibility(error);
  }, [error]);

  function control() {
    if (props.type === 'select') {
      const selected = props.options.find((option) => option.value === value);
      return (
        <Select selectedValue={value} selectedLabel={selected?.label ?? ''} onValueChange={onChange}>
          <SelectTrigger
            accessibilityLabel={`${label}, ${selected?.label ?? placeholder ?? 'not chosen'}`}
            accessibilityHint={message}
            className={`min-h-12 justify-between pr-3 ${box} ${border}`}>
            <Text className={`flex-1 px-3.5 py-2 ${inputText} ${selected ? '' : 'text-sub'}`}>
              {selected?.label ?? placeholder}
            </Text>
            <Icon name="updown" size={16} className="text-sub" />
          </SelectTrigger>
          <SelectPortal useRNModal>
            <SelectBackdrop />
            <SelectContent className="max-h-[85%] pb-safe-or-6">
              <SelectDragIndicatorWrapper>
                <SelectDragIndicator className="h-1 w-9 bg-icon-muted/40" />
              </SelectDragIndicatorWrapper>
              <SelectScrollView className="grow-0">
                {props.options.map((option) => (
                  <SelectItem key={option.value} label={option.label} value={option.value} className="min-h-11" />
                ))}
              </SelectScrollView>
            </SelectContent>
          </SelectPortal>
        </Select>
      );
    }

    if (props.type === 'date' || props.type === 'time') {
      const { type } = props;
      const format = type === 'date' ? planningDate : clockTime;
      const shown = value ? format(value) : (placeholder ?? (type === 'date' ? 'Pick a date' : 'Pick a time'));
      const current = value ? new Date(type === 'date' ? `${value}T00:00` : `2000-01-01T${value}`) : new Date();
      return (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${shown}`}
            accessibilityHint={message}
            onPress={() => {
              if (!picking && !value && Platform.OS === 'ios') onChange(pickedValue(type, new Date()));
              setPicking(!picking);
            }}
            className={`min-h-12 justify-center px-3.5 py-2 ${box} ${border}`}>
            <Text className={`${inputText} ${value ? '' : 'text-sub'}`}>{shown}</Text>
          </Pressable>
          {picking ? (
            <DateTimePicker
              mode={type}
              accentColor={PRIMARY}
              value={current}
              display={Platform.OS === 'ios' ? (type === 'date' && fontScale < LARGE_TEXT ? 'inline' : 'spinner') : 'default'}
              onValueChange={(_, picked) => {
                if (Platform.OS !== 'ios') setPicking(false);
                onChange(pickedValue(type, picked));
              }}
              onDismiss={() => setPicking(false)}
            />
          ) : null}
        </>
      );
    }

    const shared = {
      value,
      onChangeText: onChange,
      placeholder,
      'aria-label': label,
      accessibilityHint: message,
    };

    if (props.type === 'multiline') {
      return (
        <Textarea className={`h-auto min-h-[100px] ${box} ${border}`} isInvalid={!!error}>
          <TextareaInput {...shared} multiline className={`px-3.5 py-3 placeholder:text-sub ${inputText}`} />
        </Textarea>
      );
    }

    return (
      <Input className={`h-auto min-h-12 px-3.5 shadow-none data-[invalid=true]:border-danger ${box} ${border}`} isInvalid={!!error}>
        <InputField
          {...shared}
          keyboardType={props.type === 'number' ? 'number-pad' : 'default'}
          className={`h-auto min-h-12 ${inputText}`}
        />
      </Input>
    );
  }

  return (
    <Box className="gap-1.5">
      <Text className="type-secondary font-medium!">{label}</Text>
      {control()}
      {message ? <Text className={`type-secondary ${error ? 'text-danger' : 'text-sub'}`}>{message}</Text> : null}
    </Box>
  );
}
