# Структура конфигурации для Guition-ESP32-S3-4848S040

## Рабочие настройки железа

### SPI интерфейс дисплея
```yaml
spi:
  - id: lcd_spi
    clk_pin: GPIO48
    mosi_pin: GPIO47
```

### Дисплей ST7701S (480x480)
```yaml
display:
  - platform: st7701s
    id: smart_home_display
    update_interval: never
    auto_clear_enabled: false
    data_rate: 2MHz
    spi_mode: MODE3
    color_order: RGB
    dimensions:
      width: 480
      height: 480
    cs_pin: GPIO39
    de_pin: GPIO18
    hsync_pin: GPIO16
    vsync_pin: GPIO17
    pclk_pin: GPIO21
    init_sequence: 
      - 1
      - [0xFF, 0x77, 0x01, 0x00, 0x00, 0x10]
      - [0xCD, 0x00]
    pclk_frequency: 12MHz
    data_pins:
      red: [GPIO11, GPIO12, GPIO13, GPIO14, GPIO0]
      green: [GPIO8, GPIO20, GPIO3, GPIO46, GPIO9, GPIO10]
      blue: [GPIO4, GPIO5, GPIO6, GPIO7, GPIO15]
```

### Сенсорный экран GT911
```yaml
touchscreen:
  platform: gt911
  id: touchscreen_id
  display: smart_home_display
```

### Подсветка
```yaml
output:
  - platform: ledc
    pin: GPIO38
    id: backlight_output

light:
  - platform: monochromatic
    output: backlight_output
    id: display_backlight
```

## Использование для демо-дизайна

Создайте отдельный YAML файл для демо-экрана с использованием LVGL:

1. Скопируйте конфигурацию железа из `esphome_dashboard_demo.yaml`
2. Добавьте определения цветов из `default_shadcn_theme.css`
3. Включите шрифты Inter и JetBrains Mono
4. Настройте LVGL компонент для отображения карточек управления

## Настройки для production

Для полноценного домашнего использования добавьте:

- Home Assistant интеграцию
- MQTT для внешних устройств
- Сенсоры (температура, влажность)
- Скрипты для реального управления светом и климатом
- OTA обновления
- Резервное копирование конфигурации
