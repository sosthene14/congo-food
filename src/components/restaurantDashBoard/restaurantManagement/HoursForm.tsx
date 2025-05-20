import { useState, useEffect, useCallback } from 'react';
import { Calendar, dayjsLocalizer } from 'react-big-calendar';
import dayjs from 'dayjs';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore.js';
import isBetween from 'dayjs/plugin/isBetween.js';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Modal, Button, TimePicker, Checkbox, Select } from 'antd';
import { Save, Clock, Trash2 } from 'lucide-react';
import useUser from '../../../hooks/useUser';
import type { Restaurant } from '../../../store/useRestaurantStore';
import { toast } from 'react-toastify';

// Extend dayjs with the isSameOrBefore plugin
dayjs.extend(isSameOrBefore);

const localizer = dayjsLocalizer(dayjs);

const format = 'HH:mm';
const dateFormat = 'DD-MM-YYYY';

interface Hours {
  start: string;
  end: string;
}

interface DefaultOpeningHours {
  monday: Hours[];
  tuesday: Hours[];
  wednesday: Hours[];
  thursday: Hours[];
  friday: Hours[];
  saturday: Hours[];
  sunday: Hours[];
}

interface OpeningHoursException {
  date: string; // Format DD-MM-YYYY
  hours: Hours[];
}

interface CalendarOpeningHoursProps {
  restaurant: Restaurant;
}

const CalendarOpeningHours = ({ restaurant }: CalendarOpeningHoursProps) => {
  const { updateUser } = useUser();
  const [defaultOpeningHours] = useState<DefaultOpeningHours>(
    restaurant?.restaurantDefaultOpeningHours || {
      monday: [],
      tuesday: [],
      wednesday: [],
      thursday: [],
      friday: [],
      saturday: [],
      sunday: [],
    }
  );
  const [openingHoursExceptions, setOpeningHoursExceptions] = useState<OpeningHoursException[]>(
    restaurant?.restaurantOpeningHoursExceptions?.map((ex: any) => ({
      date: dayjs(ex.date).format(dateFormat),
      hours: ex.hours,
    })) || []
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [currentDateHours, setCurrentDateHours] = useState<Hours[]>([
    { start: '08:00', end: '14:00' },
    { start: '18:00', end: '22:00' },
  ]);
  const [applyToOtherDays, setApplyToOtherDays] = useState(false);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [calendarDate, setCalendarDate] = useState(dayjs()); // Track current calendar view date

  // Fonction de validation des horaires
  const validateHours = (hours: Hours[]): boolean => {
    for (let i = 0; i < hours.length; i++) {
      const { start, end } = hours[i];
      const periodName = i === 0 ? 'Matin' : 'Soir';

      // Vérifier si un seul des deux champs est rempli
      if ((start && !end) || (!start && end)) {
        toast.error(`Veuillez remplir les deux champs (début et fin) pour la période ${periodName}, ou laissez-les tous les deux vides.`);
        return false;
      }

      // Vérifier que l'heure de fin est après l'heure de début si les deux sont remplis
      if (start && end && dayjs(end, format).isSameOrBefore(dayjs(start, format))) {
        toast.error(`L'heure de fin doit être après l'heure de début pour la période ${periodName}.`);
        return false;
      }
    }
    return true;
  };

  // Générer les événements pour React Big Calendar
  const generateEvents = useCallback(() => {
    interface CalendarEvent {
      title: string;
      start: Date;
      end: Date;
      isException: boolean;
    }
    const events: CalendarEvent[] = [];
    const startDate = calendarDate.startOf('month').subtract(1, 'week'); // Include previous week's overlap
    const endDate = calendarDate.endOf('month').add(1, 'week'); // Include next week's overlap

    // Ajouter les exceptions
    openingHoursExceptions.forEach((exception) => {
      const date = dayjs(exception.date, dateFormat);
      if (date.isBetween(startDate, endDate, 'day', '[]')) {
        exception.hours.forEach((hour) => {
          events.push({
            title: `${hour?.start} - ${hour?.end}`,
            start: date
              .hour(parseInt(hour?.start?.split(':')[0]))
              .minute(parseInt(hour?.start?.split(':')[1]))
              .toDate(),
            end: date
              .hour(parseInt(hour?.end?.split(':')[0]))
              .minute(parseInt(hour?.end?.split(':')[1]))
              .toDate(),
            isException: true,
          });
        });
      }
    });

    // Ajouter les horaires par défaut pour les jours sans exception
    let currentDate = startDate;
    while (currentDate.isBefore(endDate)) {
      const dateStr = currentDate.format(dateFormat);
      const hasException = openingHoursExceptions.some((ex) => ex.date === dateStr);
      if (!hasException) {
        const dayOfWeek = currentDate.format('dddd').toLowerCase();
        const hours = defaultOpeningHours[dayOfWeek as keyof DefaultOpeningHours] || [];
        hours.forEach((hour) => {
          events.push({
            title: `${hour.start} - ${hour.end}`,
            start: currentDate
              .hour(parseInt(hour.start.split(':')[0]))
              .minute(parseInt(hour.start.split(':')[1]))
              .toDate(),
            end: currentDate
              .hour(parseInt(hour.end.split(':')[0]))
              .minute(parseInt(hour.end.split(':')[1]))
              .toDate(),
            isException: false,
          });
        });
      }
      currentDate = currentDate.add(1, 'day');
    }

    return events;
  }, [calendarDate, defaultOpeningHours, openingHoursExceptions]);

  const events = generateEvents();

  // Charger les horaires pour la date sélectionnée
  useEffect(() => {
    if (selectedDate) {
      const exception = openingHoursExceptions.find((ex) => ex.date === selectedDate);
      if (exception) {
        setCurrentDateHours(exception.hours);
      } else {
        const dayOfWeek = dayjs(selectedDate, dateFormat).format('dddd').toLowerCase();
        const defaultHours = defaultOpeningHours[dayOfWeek as keyof DefaultOpeningHours] || [];
        setCurrentDateHours(defaultHours.length > 0 ? defaultHours : [
          { start: '08:00', end: '14:00' },
          { start: '18:00', end: '22:00' },
        ]);
      }
    }
  }, [selectedDate, defaultOpeningHours, openingHoursExceptions]);

  // Gérer la sélection d'une date
  const handleSelectSlot = ({ start }: { start: Date }) => {
    const dateStr = dayjs(start).format(dateFormat);
    if (dayjs(start).isBefore(dayjs(), 'day')) {
      toast.warning("Les dates passées ne peuvent pas être sélectionnées.");
      return;
    }
    setSelectedDate(dateStr);
    setIsModalVisible(true);
  };

  // Gérer la navigation dans le calendrier
  const handleNavigate = (newDate: Date) => {
    setCalendarDate(dayjs(newDate));
  };

  // Gérer les changements d'horaires
  const handleHoursChange = (periodIndex: number, field: 'start' | 'end', value: string) => {
    const updatedHours = [...currentDateHours];
    updatedHours[periodIndex] = { ...updatedHours[periodIndex], [field]: value };
    setCurrentDateHours(updatedHours);
  };

  // Sauvegarder les horaires
  const handleSaveHours = async () => {
    if (!selectedDate) return;

    // Valider les horaires
    if (!validateHours(currentDateHours)) {
      return;
    }

    const dayOfWeek = dayjs(selectedDate, dateFormat).format('dddd').toLowerCase();
    const defaultHours = defaultOpeningHours[dayOfWeek as keyof DefaultOpeningHours] || [];
    const isSameAsDefault = JSON.stringify(defaultHours) === JSON.stringify(currentDateHours);

    let updatedExceptions = [...openingHoursExceptions];
    if (isSameAsDefault) {
      updatedExceptions = updatedExceptions.filter((ex) => ex.date !== selectedDate);
    } else {
      const existingExceptionIndex = updatedExceptions.findIndex((ex) => ex.date === selectedDate);
      if (existingExceptionIndex >= 0) {
        updatedExceptions[existingExceptionIndex] = { date: selectedDate, hours: currentDateHours };
      } else {
        updatedExceptions.push({ date: selectedDate, hours: currentDateHours });
      }
    }

    if (applyToOtherDays && selectedDays.length > 0) {
      selectedDays.forEach((day) => {
        const dayOfWeekForOtherDay = dayjs(day, dateFormat).format('dddd').toLowerCase();
        const defaultHoursForOtherDay = defaultOpeningHours[dayOfWeekForOtherDay as keyof DefaultOpeningHours] || [];
        const isSameAsDefaultForOtherDay = JSON.stringify(defaultHoursForOtherDay) === JSON.stringify(currentDateHours);

        if (isSameAsDefaultForOtherDay) {
          updatedExceptions = updatedExceptions.filter((ex) => ex.date !== day);
        } else {
          const existingExceptionIndex = updatedExceptions.findIndex((ex) => ex.date === day);
          if (existingExceptionIndex >= 0) {
            updatedExceptions[existingExceptionIndex] = { date: day, hours: currentDateHours };
          } else {
            updatedExceptions.push({ date: day, hours: currentDateHours });
          }
        }
      });
      toast.success(`Horaires appliqués à ${selectedDays.length} jour(s) supplémentaire(s)`);
    }

    // Convertir les dates au format Date pour MongoDB
    const exceptionsForDb = updatedExceptions.map((ex) => ({
      date: dayjs(ex.date, dateFormat).toDate(),
      hours: ex.hours,
    }));

    try {
      setIsAdding(true);
      await updateUser(restaurant?.id, {
        ...restaurant,
        restaurantDefaultOpeningHours: defaultOpeningHours,
        restaurantOpeningHoursExceptions: exceptionsForDb,
      } as unknown as Restaurant);
      setIsAdding(false);
      toast.success('Horaires enregistrés avec succès !');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde des horaires.');
      console.error(error);
      setIsAdding(false);
      return;
    }

    // Mettre à jour l'état local
    setOpeningHoursExceptions(updatedExceptions);

    setIsModalVisible(false);
    setApplyToOtherDays(false);
    setSelectedDays([]);
  };

  // Effacer les horaires pour la date sélectionnée
  const handleClearHours = async () => {
    if (!selectedDate) return;

    // Supprimer l'exception pour la date sélectionnée
    let updatedExceptions = openingHoursExceptions.filter((ex) => ex.date !== selectedDate);

    // Convertir les dates au format Date pour MongoDB
    const exceptionsForDb = updatedExceptions.map((ex) => ({
      date: dayjs(ex.date, dateFormat).toDate(),
      hours: ex.hours,
    }));

    try {
      setIsDeleting(true);
      await updateUser(restaurant.id, {
        ...restaurant,
        restaurantDefaultOpeningHours: defaultOpeningHours,
        restaurantOpeningHoursExceptions: exceptionsForDb,
      } as unknown as Restaurant);
      setIsDeleting(false);
      toast.success('Horaires supprimés avec succès !');
    } catch (error) {
      toast.error('Erreur lors de la suppression des horaires.');
      console.error(error);
      setIsDeleting(false);
      return;
    }

    // Mettre à jour l'état local
    setOpeningHoursExceptions(updatedExceptions);

    setIsModalVisible(false);
    setApplyToOtherDays(false);
    setSelectedDays([]);
  };

  // Options pour appliquer à d'autres jours
  const getNextDays = () => {
    const days = [];
    const startDate = calendarDate.startOf('month');
    const endDate = calendarDate.endOf('month');
    let currentDate = startDate;

    while (currentDate.isBefore(endDate) || currentDate.isSame(endDate, 'day')) {
      const dateStr = currentDate.format(dateFormat);
      // Exclure les dates passées
      if (!currentDate.isBefore(dayjs(), 'day')) {
        days.push({
          value: dateStr,
          label: `${dateStr} (${new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(currentDate.toDate())})`,
        });
      }
      currentDate = currentDate.add(1, 'day');
    }
    return days;
  };

  // Désactiver les dates passées
  const slotPropGetter = (date: Date) => {
    if (dayjs(date).isBefore(dayjs(), 'day')) {
      return {
        className: 'rbc-slot-disabled',
        style: { backgroundColor: '#f0f0f0', opacity: 0.5 },
      };
    }
    return {};
  };

  // Styliser les événements (exceptions vs horaires par défaut)
  const eventPropGetter = (event: any) => {
    return {
      style: {
        backgroundColor: event.isException ? '#1890ff' : '#52c41a',
        borderRadius: '4px',
        color: 'white',
        padding: '2px 4px',
        fontSize: '12px',
      },
    };
  };

  // Vérifier si la date sélectionnée a une exception
  const hasException = selectedDate
    ? openingHoursExceptions.some((ex) => ex.date === selectedDate)
    : false;

  // Désactiver le bouton Sauvegarder si les horaires ne sont pas valides
  const isSaveDisabled = !validateHours(currentDateHours);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
        <Clock className="w-6 h-6 mr-2 text-orange-600" />
        Calendrier des horaires d'ouverture
      </h3>

      <div style={{ height: 600 }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          selectable
          onSelectSlot={handleSelectSlot}
          onNavigate={handleNavigate}
          defaultView="month"
          views={['month', 'week', 'day']}
          slotPropGetter={slotPropGetter}
          eventPropGetter={eventPropGetter}
          style={{ height: '100%' }}
          messages={{
            today: 'Aujourd’hui',
            previous: 'Précédent',
            next: 'Suivant',
            month: 'Mois',
            week: 'Semaine',
            day: 'Jour',
          }}
        />
      </div>

      <Modal
        title={`Définir les heures d'ouverture - ${selectedDate || ''}`}
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        width={700}
      >
        <div className="space-y-6 p-4">
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <h4 className="text-md font-semibold text-gray-800 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-orange-600" />
              Horaires pour cette date
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Matin</label>
                <div className="flex items-center space-x-4">
                  <TimePicker
                    format={format}
                    value={currentDateHours[0]?.start ? dayjs(currentDateHours[0].start, format) : null}
                    onChange={(_time, timeString) => handleHoursChange(0, 'start', timeString as string)}
                    className="w-full"
                  />
                  <span className="text-gray-600">-</span>
                  <TimePicker
                    format={format}
                    value={currentDateHours[0]?.end ? dayjs(currentDateHours[0].end, format) : null}
                    onChange={(_time, timeString) => handleHoursChange(0, 'end', timeString as string)}
                    className="w-full"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-2">Soir</label>
                <div className="flex items-center space-x-4">
                  <TimePicker
                    format={format}
                    value={currentDateHours[1]?.start ? dayjs(currentDateHours[1].start, format) : null}
                    onChange={(_time, timeString) => handleHoursChange(1, 'start', timeString as string)}
                    className="w-full"
                  />
                  <span className="text-gray-600">-</span>
                  <TimePicker
                    format={format}
                    value={currentDateHours[1]?.end ? dayjs(currentDateHours[1].end, format) : null}
                    onChange={(_time, timeString) => handleHoursChange(1, 'end', timeString as string)}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
            <div className="flex items-center mb-4">
              <Checkbox
                checked={applyToOtherDays}
                onChange={(e) => setApplyToOtherDays(e.target.checked)}
              />
              <span className="ml-2 text-sm font-medium text-gray-800">
                Appliquer ces horaires à d'autres dates
              </span>
            </div>
            {applyToOtherDays && (
              <Select
                mode="multiple"
                placeholder="Sélectionnez les dates"
                value={selectedDays}
                onChange={setSelectedDays}
                options={getNextDays()}
                className="w-full"
              />
            )}
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              loading={isDeleting}
              onClick={handleClearHours}
              disabled={!hasException}
              className="flex items-center gap-2 border-red-300 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="w-4 h-4" />
              Effacer
            </Button>
            <Button onClick={() => setIsModalVisible(false)}>Annuler</Button>
            <Button
              type="primary"
              loading={isAdding}
              onClick={handleSaveHours}
              disabled={isSaveDisabled}
              className="bg-orange-600 hover:bg-orange-700 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Sauvegarder
            </Button>
          </div>
        </div>
      </Modal>

      <div className="mt-6 flex flex-wrap gap-4 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-200">
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
          <span>Horaires exceptionnels</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
          <span>Horaires par défaut</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 rounded-full bg-gray-300 mr-2"></div>
          <span>Dates passées (non sélectionnables)</span>
        </div>
      </div>
    </div>
  );
};

export default CalendarOpeningHours;