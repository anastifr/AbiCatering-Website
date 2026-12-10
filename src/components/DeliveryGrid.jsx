import { STATUS_STYLE, STATUS_LABEL } from "../lib/subscription";

export default function DeliveryGrid({ deliveries, onPick, selectedDate }) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {deliveries.map((d) => {
          const day = d.date.slice(8);
          const month = d.date.slice(5, 7);
          const Tag = onPick ? "button" : "div";
          const isSelected = selectedDate && selectedDate === d.date;
          return (
            <Tag
              key={d.date}
              type={onPick ? "button" : undefined}
              onClick={onPick ? () => onPick(d) : undefined}
              title={STATUS_LABEL[d.status]}
              className={
                `rounded-lg p-2 text-center text-xs transition ${STATUS_STYLE[d.status]} ` +
                (isSelected ? "ring-2 ring-abi-red ring-offset-2" : "")
              }
            >
              <span className="block text-base font-bold">{day}/{month}</span>
              {STATUS_LABEL[d.status]}
            </Tag>
          );
        })}
      </div>
    </div>
  );
}
